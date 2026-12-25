import UIKit
import WebKit

/// One persistent page. The game owns controls, saving, audio and multiplayer.
final class GameViewController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    private let game: URL = {
        let address = Bundle.main.object(forInfoDictionaryKey: "AgliticaGameURL") as? String ?? ""
        if let url = URL(string: address), url.scheme == "https", url.host != nil,
           url.user == nil, url.password == nil { return url }
        return URL(string: "https://world.aglit.ai/")!
    }()
    private let offline = OfflineView()
    private var retriedRenderer = false
    private var web: WKWebView { view as! WKWebView }

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        let page = WKWebView(frame: .zero, configuration: config)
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
        retriedRenderer = false
        offline.isHidden = true
        web.load(URLRequest(url: game))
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
        showRetry()
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        failed(error)
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        failed(error)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        guard !retriedRenderer else { return showRetry() }
        retriedRenderer = true
        if webView.url == nil { webView.load(URLRequest(url: game)) }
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
