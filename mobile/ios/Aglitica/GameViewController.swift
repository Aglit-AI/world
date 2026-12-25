import AuthenticationServices
import CryptoKit
import UIKit
import UserNotifications
import WebKit

/// One full-screen web view showing the hosted game, and nothing else.
final class GameViewController: UIViewController {
    static let callbackScheme = "ai.aglit.aglitica"

    private let game: URL?
    private var web: WKWebView!
    private let offline = OfflineView()
    private let haptic = UIImpactFeedbackGenerator(style: .medium)
    private var signInSession: ASWebAuthenticationSession?
    private var verifier = ""
    private var journeyOpen = false
    private var active = true

    init(address: String) {
        let url = URL(string: address.trimmingCharacters(in: .whitespacesAndNewlines))
        let scheme = url?.scheme?.lowercased()
        game = (scheme == "https" || scheme == "http") && url?.host != nil ? url : nil
        super.init(nibName: nil, bundle: nil)
    }

    required init?(coder: NSCoder) { fatalError("not used") }

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()   // kept on disk: the save outlives closing the app and updates
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.preferences.javaScriptCanOpenWindowsAutomatically = false
        config.userContentController.add(MessageProxy(self), name: "aglitica")

        if let game, game.scheme == "https" {
            let alerts = PartyAlerts(game)
            config.userContentController.addScriptMessageHandler(alerts, contentWorld: .page, name: "partyAlerts")
            UNUserNotificationCenter.current().delegate = alerts
        }
        let web = WKWebView(frame: .zero, configuration: config)
        web.isOpaque = false                   // the launch art stays behind the page until it draws
        web.backgroundColor = .clear
        web.scrollView.backgroundColor = .clear
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never   // the page places itself with env(safe-area-inset-*)
        web.allowsLinkPreview = false
        web.allowsBackForwardNavigationGestures = false
        #if DEBUG
        if #available(iOS 16.4, *) { web.isInspectable = true }   // Safari's inspector, debug builds only
        #endif
        web.navigationDelegate = self
        web.uiDelegate = self
        self.web = web

        let root = UIView()
        root.backgroundColor = UIColor(red: 0.04, green: 0.05, blue: 0.07, alpha: 1)
        let mark = UIImageView(image: UIImage(named: "LaunchMark"))
        mark.contentMode = .scaleAspectFill
        mark.clipsToBounds = true
        for v in [mark, web, offline] as [UIView] {
            v.frame = root.bounds
            v.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            root.addSubview(v)
        }
        offline.isHidden = true
        offline.retry.addTarget(self, action: #selector(tryAgain), for: .touchUpInside)
        view = root
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        guard let game else {
            offline.show("This build has no game address. Set it in Config/Local.xcconfig and build again.", retry: false)
            return
        }
        web.load(URLRequest(url: game))
    }

    // MARK: game ↔ app

    func lifecycle(_ state: String) {
        active = state == "resume"
        updateIdleTimer()
        web?.evaluateJavaScript("window.__agliticaLife && window.__agliticaLife('\(state)')", completionHandler: nil)
    }

    private func updateIdleTimer() {
        UIApplication.shared.isIdleTimerDisabled = active && journeyOpen
    }

    fileprivate func received(_ message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, isGameOrigin(message.frameInfo.securityOrigin),
              let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
        switch type {
        case "haptic":
            let ms = (body["ms"] as? NSNumber)?.doubleValue ?? 20
            haptic.impactOccurred(intensity: CGFloat(min(1, max(0.25, ms / 45))))
        case "awake":
            journeyOpen = (body["on"] as? Bool) ?? false
            updateIdleTimer()
        default:
            break
        }
    }

    fileprivate func isGame(_ url: URL) -> Bool {
        guard let game else { return false }
        return url.scheme?.lowercased() == game.scheme?.lowercased()
            && url.host?.lowercased() == game.host?.lowercased()
            && url.port == game.port
    }

    private func isGameOrigin(_ origin: WKSecurityOrigin) -> Bool {
        guard let game else { return false }
        let port = origin.port == 0 ? nil : origin.port
        return origin.protocol.lowercased() == game.scheme?.lowercased()
            && origin.host.lowercased() == game.host?.lowercased()
            && port == game.port
    }

    // MARK: lost connection

    private func showOffline() {
        offline.show("The game could not be reached. Check that the phone is online, then try again.", retry: true)
    }

    @objc private func tryAgain() {
        guard let game else { return }
        offline.isHidden = true
        web.load(URLRequest(url: game))
    }

    // MARK: signing in

    /// Google and Apple refuse to sign in inside an embedded web view, so the game's /auth/login
    /// opens in the system's sign-in browser and comes back to ai.aglit.aglitica://auth?code=…
    /// The one-time code is exchanged by the game server for the usual session cookie (see SIGN-IN.md).
    private func signIn(_ login: URL) {
        guard signInSession == nil, var parts = URLComponents(url: login, resolvingAgainstBaseURL: false) else { return }
        verifier = Self.randomVerifier()
        let challenge = Data(SHA256.hash(data: Data(verifier.utf8))).base64URL
        parts.queryItems = (parts.queryItems ?? []) + [URLQueryItem(name: "app", value: "ios"),
                                                       URLQueryItem(name: "challenge", value: challenge)]
        guard let url = parts.url else { return }
        let session = ASWebAuthenticationSession(url: url, callbackURLScheme: Self.callbackScheme) { [weak self] back, _ in
            DispatchQueue.main.async { self?.finishSignIn(back) }
        }
        session.presentationContextProvider = self
        session.prefersEphemeralWebBrowserSession = false
        signInSession = session
        if !session.start() { signInSession = nil }
    }

    private func finishSignIn(_ back: URL?) {
        signInSession = nil
        let code = back.flatMap { URLComponents(url: $0, resolvingAgainstBaseURL: false) }?
            .queryItems?.first(where: { $0.name == "code" })?.value
        // cancelled or refused: the title screen stays, and Continue local still works
        guard let game, let code, !verifier.isEmpty, var finish = URLComponents(url: game, resolvingAgainstBaseURL: false) else { return }
        finish.path = "/auth/app"
        finish.query = nil
        guard let url = finish.url else { return }
        var form = URLComponents()
        form.queryItems = [URLQueryItem(name: "code", value: code), URLQueryItem(name: "verifier", value: verifier)]
        verifier = ""
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
        request.httpBody = form.percentEncodedQuery?.data(using: .utf8)
        web.load(request)
    }

    private static func randomVerifier() -> String {
        var bytes = [UInt8](repeating: 0, count: 32)
        _ = SecRandomCopyBytes(kSecRandomDefault, bytes.count, &bytes)
        return Data(bytes).base64URL
    }
}

// MARK: - navigation: only the game's own address opens inside

extension GameViewController: WKNavigationDelegate, WKUIDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { return decisionHandler(.cancel) }
        let scheme = url.scheme?.lowercased() ?? ""
        let mainFrame = action.targetFrame?.isMainFrame ?? true
        if scheme == "about" || scheme == "blob" || scheme == "data" { return decisionHandler(.allow) }
        if isGame(url) {
            if mainFrame && url.path == "/auth/login" {
                decisionHandler(.cancel)
                signIn(url)
                return
            }
            return decisionHandler(.allow)
        }
        decisionHandler(.cancel)
        // a page from elsewhere never loads in the app; a link the player follows opens in the browser
        if mainFrame && ["http", "https", "mailto"].contains(scheme) { UIApplication.shared.open(url) }
    }

    func webView(_ webView: WKWebView, decidePolicyFor response: WKNavigationResponse,
                 decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        if response.isForMainFrame, let http = response.response as? HTTPURLResponse, http.statusCode >= 500 {
            decisionHandler(.cancel)
            showOffline()
            return
        }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        failed(error)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        failed(error)
    }

    private func failed(_ error: Error) {
        let e = error as NSError
        if e.domain == NSURLErrorDomain && e.code == NSURLErrorCancelled { return }
        if e.domain == "WebKitErrorDomain" && e.code == 102 { return }   // a load this app cancelled on purpose
        showOffline()
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        // iOS ended the page to free memory: open it again; the save is already in storage
        if let game { webView.load(URLRequest(url: game)) }
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url {
            if isGame(url) { webView.load(action.request) }
            else if ["http", "https"].contains(url.scheme?.lowercased() ?? "") { UIApplication.shared.open(url) }
        }
        return nil
    }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        present(alert, animated: true)
    }
}

extension GameViewController: ASWebAuthenticationPresentationContextProviding {
    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        view.window ?? ASPresentationAnchor()
    }
}

/// Holds the controller weakly, so the web view's message handler does not keep it alive.
private final class MessageProxy: NSObject, WKScriptMessageHandler {
    weak var owner: GameViewController?
    init(_ owner: GameViewController) { self.owner = owner }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        owner?.received(message)
    }
}

private extension Data {
    var base64URL: String {
        base64EncodedString().replacingOccurrences(of: "+", with: "-")
            .replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }
}

private final class PartyAlerts: NSObject, WKScriptMessageHandlerWithReply, UNUserNotificationCenterDelegate {
    private let game: URL
    private let key = "party-invite"
    private var enabled = false
    private var last = -Double.infinity

    init(_ game: URL) { self.game = game }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        let origin = message.frameInfo.securityOrigin
        guard message.frameInfo.isMainFrame, origin.protocol == "https",
              origin.host.lowercased() == game.host?.lowercased(),
              (origin.port == 0 ? 443 : origin.port) == (game.port ?? 443),
              let action = message.body as? String else { return replyHandler(false, nil) }
        let center = UNUserNotificationCenter.current()
        switch action {
        case "enable":
            center.requestAuthorization(options: [.alert]) { granted, _ in
                DispatchQueue.main.async {
                    self.enabled = granted
                    replyHandler(granted, nil)
                }
            }
            return
        case "clear", "disable":
            if action == "disable" { enabled = false }
            center.removePendingNotificationRequests(withIdentifiers: [key])
            center.removeDeliveredNotifications(withIdentifiers: [key])
        case "invite" where enabled && ProcessInfo.processInfo.systemUptime - last >= 20:
            last = ProcessInfo.processInfo.systemUptime
            let content = UNMutableNotificationContent()
            content.title = "Party invitation"
            content.body = "Return to the game to respond."
            center.add(UNNotificationRequest(identifier: key, content: content, trigger: nil))
        default: break
        }
        replyHandler(enabled, nil)
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification,
                                withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        completionHandler(notification.request.identifier == key ? [.banner] : [])
    }
}
