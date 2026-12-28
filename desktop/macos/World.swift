import SwiftUI
import WebKit

@main
struct WorldApp: App {
    var body: some Scene {
        Window("World", id: "world") {
            Game().frame(minWidth: 760, minHeight: 440)
        }
        .defaultSize(width: 1280, height: 800)
    }
}

private struct Game: NSViewRepresentable {
    func makeCoordinator() -> Navigation { Navigation() }

    func makeNSView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.userContentController.addScriptMessageHandler(WorldModel(Navigation.game), contentWorld: .page, name: "worldModel")
        config.preferences.isElementFullscreenEnabled = true
        config.mediaTypesRequiringUserActionForPlayback = []
        let page = WKWebView(frame: .zero, configuration: config)
        page.navigationDelegate = context.coordinator
        page.uiDelegate = context.coordinator
        page.load(URLRequest(url: Navigation.game))
        return page
    }

    func updateNSView(_ page: WKWebView, context: Context) {}
}

@MainActor
private final class Navigation: NSObject, WKNavigationDelegate, WKUIDelegate {
    static let game = URL(string: "https://world.aglit.ai/")!
    private var retriedRenderer = false
    private var showingError = false

    func webView(_ page: WKWebView, didFinish navigation: WKNavigation!) {
        // The web view receives gameplay keys, mouse movements and clicks directly.
        page.window?.makeFirstResponder(page)
    }

    func webView(_ page: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { return decisionHandler(.cancel) }
        let secure = url.scheme == "https" && url.user == nil && url.password == nil && (url.port ?? 443) == 443
        let local = secure && url.host?.lowercased() == Self.game.host
        if let target = action.targetFrame, !target.isMainFrame {
            return decisionHandler(local || url.absoluteString == "about:blank" ? .allow : .cancel)
        }
        if local && !url.path.hasPrefix("/src/legal/") && action.targetFrame != nil {
            return decisionHandler(.allow)
        }
        decisionHandler(.cancel)
        guard action.sourceFrame.isMainFrame else { return }
        if secure, url.host == "console.aglit.ai",
           URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.contains(URLQueryItem(name: "login", value: "1")) == true {
            // Browser login needs a new request, bound to the browser's own session.
            let prompt = NSAlert()
            prompt.messageText = String(localized: "Play in your browser?")
            prompt.informativeText = String(localized: "Sign in there to use your account. This app keeps its own local save.")
            prompt.addButton(withTitle: String(localized: "Open browser"))
            prompt.addButton(withTitle: String(localized: "Cancel"))
            if prompt.runModal() == .alertFirstButtonReturn { NSWorkspace.shared.open(Self.game) }
        } else if (action.navigationType == .linkActivated || action.targetFrame == nil),
                  secure || url.scheme == "mailto" {
            NSWorkspace.shared.open(url)
        }
    }

    func webView(_ page: WKWebView, decidePolicyFor response: WKNavigationResponse,
                 decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        if response.isForMainFrame, let http = response.response as? HTTPURLResponse, http.statusCode >= 400 {
            decisionHandler(.cancel)
            offerRetry(page)
        } else { decisionHandler(.allow) }
    }

    private func offerRetry(_ page: WKWebView) {
        guard !showingError else { return }
        showingError = true
        defer { showingError = false }
        let alert = NSAlert()
        alert.messageText = String(localized: "Unable to open World.")
        alert.informativeText = String(localized: "Check your internet connection and try again.")
        alert.addButton(withTitle: String(localized: "Try again"))
        alert.addButton(withTitle: String(localized: "Quit"))
        if alert.runModal() == .alertFirstButtonReturn {
            retriedRenderer = false
            page.load(URLRequest(url: Self.game))
        } else { NSApp.terminate(nil) }
    }

    private func failed(_ page: WKWebView, _ error: Error) {
        let cause = error as NSError
        if cause.domain == NSURLErrorDomain && cause.code == NSURLErrorCancelled { return }
        if cause.domain == WKError.errorDomain && cause.code == WKError.webContentProcessTerminated.rawValue { return }
        if cause.domain == "WebKitErrorDomain" && cause.code == 102 { return }
        offerRetry(page)
    }

    func webView(_ page: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        failed(page, error)
    }

    func webView(_ page: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        failed(page, error)
    }

    func webViewWebContentProcessDidTerminate(_ page: WKWebView) {
        guard !retriedRenderer else { return offerRetry(page) }
        retriedRenderer = true
        page.load(URLRequest(url: Self.game))
    }

    func webView(_ page: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let alert = NSAlert()
        alert.messageText = message
        alert.runModal()
        completionHandler()
    }

    func webView(_ page: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = NSAlert()
        alert.messageText = message
        alert.addButton(withTitle: String(localized: "OK"))
        alert.addButton(withTitle: String(localized: "Cancel"))
        completionHandler(alert.runModal() == .alertFirstButtonReturn)
    }
}
