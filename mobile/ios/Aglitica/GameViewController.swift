import UIKit
import OSLog
import WebKit

// Keep form navigation for account and settings fields. The two chat
// composers already have Send and a way back to the game.
private final class GamePage: WKWebView {
    var chatting = false {
        didSet {
            guard oldValue != chatting else { return }
            // WebKit may have already focused a descendant by the time JS notifies us.
            func refresh(_ view: UIView) {
                if view.isFirstResponder { view.reloadInputViews(); return }
                for child in view.subviews { refresh(child) }
            }
            refresh(self)
        }
    }
    override var inputAccessoryView: UIView? { chatting ? nil : super.inputAccessoryView }
}

private final class KeyboardHandler: NSObject, WKScriptMessageHandler {
    weak var page: GamePage?
    init(_ page: GamePage) { self.page = page }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let active = message.body as? Bool else { return }
        page?.chatting = active
    }
}

/// One persistent page. The game owns controls, saving, audio and multiplayer.
final class GameViewController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    private let game: URL = {
        let address = Bundle.main.object(forInfoDictionaryKey: "AgliticaGameURL") as? String ?? ""
        if var origin = URLComponents(string: address), origin.scheme == "https", origin.host != nil,
           origin.user == nil, origin.password == nil, origin.query == nil, origin.fragment == nil,
           ["", "/"].contains(origin.percentEncodedPath) {
            origin.path = "/"
            if let url = origin.url { return url }
        }
        return URL(string: "https://world.aglit.ai/")!
    }()
    private let offline = OfflineView()
    private let log = Logger(subsystem: "ai.aglit.world", category: "navigation")
    private var recovering = false
    private var recoveredAt: TimeInterval?
    private var triedHome = false
    private var retryURL: URL?
    private var web: WKWebView { view as! WKWebView }

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }

    override func loadView() {
        let config = WKWebViewConfiguration()
        // Allow the existing offline worker only on the configured World site.
        let domains = Bundle.main.object(forInfoDictionaryKey: "WKAppBoundDomains") as? [String]
        config.limitsNavigationsToAppBoundDomains = domains?.contains(game.host ?? "") == true
        config.userContentController.addScriptMessageHandler(WorldModel(game), contentWorld: .page, name: "worldModel")
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        let page = GamePage(frame: .zero, configuration: config)
        // A weak delegate avoids a page → controller → page retain cycle.
        config.userContentController.add(KeyboardHandler(page), contentWorld: .defaultClient, name: "chatKeyboard")
        let keyboard = """
        const chat = '.net-talk > input, .talk-field > input';
        const notify = active => window.webkit.messageHandlers.chatKeyboard.postMessage(active);
        document.addEventListener('focus', e => notify(e.target.matches?.(chat) === true), true);
        window.addEventListener('pagehide', () => notify(false));
        """
        config.userContentController.addUserScript(WKUserScript(source: keyboard, injectionTime: .atDocumentStart,
                                                              forMainFrameOnly: true, in: .defaultClient))
        page.navigationDelegate = self
        page.uiDelegate = self
        page.isOpaque = false
        page.backgroundColor = .black
        page.scrollView.contentInsetAdjustmentBehavior = .never
        page.scrollView.bounces = false
        page.scrollView.isScrollEnabled = false
        view = page
        offline.frame = page.bounds
        offline.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        offline.retry.addTarget(self, action: #selector(retry), for: .touchUpInside)
        page.addSubview(offline)
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        retry()
    }

    @objc private func retry() {
        recovering = false
        recoveredAt = nil
        triedHome = false
        offline.isHidden = true
        web.load(URLRequest(url: retryURL ?? game))
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if recovering && recoveredAt == nil { recoveredAt = ProcessInfo.processInfo.systemUptime }
        triedHome = false
        offline.isHidden = true
        retryURL = nil
    }

    /// A cold scene can supply the link before loadView. A running game owns its save and travel.
    func openLink(_ link: URL) {
        guard let target = gameLink(link), target != game else { return }
        guard isViewLoaded, offline.isHidden, let current = web.url, isGame(current) else {
            retryURL = target
            if isViewLoaded { retry() }
            return
        }
        // Older clients read invitations only at startup, including fragment-only links.
        // WebKit passes the URL as data, never as part of the JavaScript source.
        web.callAsyncJavaScript("""
            if (typeof window.__agliticaOpenLink === 'function') return window.__agliticaOpenLink(url) === true;
            history.replaceState(history.state, '', url);
            location.reload();
            """, arguments: ["url": target.absoluteString], in: nil, in: .page, completionHandler: nil)
    }

    /// Only the game root is linkable. The site interprets all gameplay parameters.
    private func gameLink(_ url: URL) -> URL? {
        guard let link = URLComponents(url: url, resolvingAgainstBaseURL: false),
              let host = link.percentEncodedHost?.lowercased(), link.user == nil, link.password == nil,
              ["", "/"].contains(link.percentEncodedPath),
              var target = URLComponents(url: game, resolvingAgainstBaseURL: false) else { return nil }
        var query = link.percentEncodedQuery
        if link.scheme?.lowercased() == "aglitworld" {
            guard link.port == nil, host.range(of: "^[a-z][a-z0-9_-]{0,62}$", options: .regularExpression) != nil,
                  !["auth", "login", "logout", "callback", "legal"].contains(host) else { return nil }
            if host != "open" {
                guard link.queryItems?.contains(where: { $0.name == "go" }) != true else { return nil }
                query = "go=" + host + (query.flatMap { $0.isEmpty ? nil : "&" + $0 } ?? "")
            }
        } else {
            guard link.scheme?.lowercased() == "https", host == "world.aglit.ai",
                  (link.port ?? 443) == 443 else { return nil }
        }
        let browserOnly = ["login", "reauth", "redirectto", "access_token", "id_token", "refresh_token"]
        for fields in [query, link.percentEncodedFragment].compactMap({ $0 }) {
            for field in fields.split(separator: "&") {
                let key = String(field.prefix { $0 != "=" }).removingPercentEncoding?.lowercased() ?? ""
                if browserOnly.contains(key) { return nil }
            }
        }
        target.percentEncodedQuery = query
        target.percentEncodedFragment = link.percentEncodedFragment
        return target.url
    }

    private func isGame(_ url: URL) -> Bool {
        url.scheme == "https" && url.user == nil && url.password == nil &&
        url.host?.lowercased() == game.host?.lowercased() && (url.port ?? 443) == (game.port ?? 443)
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { return decisionHandler(.cancel) }
        if let target = action.targetFrame, !target.isMainFrame {
            return decisionHandler(isGame(url) || url.absoluteString == "about:blank" ? .allow : .cancel)
        }
        if isGame(url), !url.path.hasPrefix("/src/legal/"), action.targetFrame != nil {
            return decisionHandler(.allow)
        }
        decisionHandler(.cancel)
        guard action.sourceFrame.isMainFrame else { return }
        if url.scheme == "https", url.host == "console.aglit.ai",
           URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.contains(URLQueryItem(name: "login", value: "1")) == true {
            // Opening our own universal link through UIApplication stays outside this app.
            // The browser must start its own login with its own cookies.
            let prompt = UIAlertController(title: "Play in your browser?",
                message: "Choose Sign in there to use your account. This app keeps its own local save.", preferredStyle: .alert)
            prompt.addAction(UIAlertAction(title: "Cancel", style: .cancel))
            prompt.addAction(UIAlertAction(title: "Open browser", style: .default) { [game] _ in
                UIApplication.shared.open(game)
            })
            present(prompt, animated: true)
        } else if (action.navigationType == .linkActivated || action.targetFrame == nil),
                  ["https", "mailto"].contains(url.scheme ?? ""), url.user == nil, url.password == nil {
            UIApplication.shared.open(url)
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor response: WKNavigationResponse,
                 decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        if response.isForMainFrame, let http = response.response as? HTTPURLResponse, http.statusCode >= 400 {
            log.error("Main page HTTP status \(http.statusCode)")
            decisionHandler(.cancel)
            showRetry()
        } else { decisionHandler(.allow) }
    }

    private func showRetry() {
        offline.show("Unable to open the game.", retry: true)
    }

    private func failed(_ error: Error) {
        let e = error as NSError
        if e.domain == NSURLErrorDomain && e.code == NSURLErrorCancelled { return }
        if e.domain == WKError.errorDomain && e.code == WKError.webContentProcessTerminated.rawValue { return }
        if e.domain == "WebKitErrorDomain" && e.code == 102 { return }
        log.error("Main page failure \(e.domain, privacy: .public) \(e.code)")
        // The worker only serves a clean home navigation offline. Never replay
        // an invitation, auth callback or arbitrary query as a cached response.
        if e.domain == NSURLErrorDomain,
           [NSURLErrorNotConnectedToInternet, NSURLErrorNetworkConnectionLost,
            NSURLErrorTimedOut, NSURLErrorCannotFindHost, NSURLErrorCannotConnectToHost].contains(e.code),
           !triedHome, let url = e.userInfo[NSURLErrorFailingURLErrorKey] as? URL,
           isGame(url), url.path == "/", url.query != nil {
            triedHome = true
            web.load(URLRequest(url: game))
            return
        }
        showRetry()
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        failed(error)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        failed(error)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        guard offline.isHidden else { return }
        // Count repeated exits during startup as one incident. didFinish alone
        // is too early to reset the guard because the scene is still loading.
        if recovering {
            guard let recoveredAt, ProcessInfo.processInfo.systemUptime - recoveredAt >= 60 else {
                log.error("Web content stopped again during recovery")
                return showRetry()
            }
        }
        log.notice("Web content stopped, reopening World")
        recovering = true
        recoveredAt = nil
        if webView.url == nil { webView.load(URLRequest(url: retryURL ?? game)) }
        else { webView.reload() }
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
