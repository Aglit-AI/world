import WebKit
#if canImport(FoundationModels)
import FoundationModels
#endif

@MainActor
final class WorldModel: NSObject, WKScriptMessageHandlerWithReply {
    private let game: URL
    init(_ game: URL) { self.game = game }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        let origin = message.frameInfo.securityOrigin
        guard message.frameInfo.isMainFrame, origin.protocol == "https", origin.host == game.host,
              (origin.port == 0 ? 443 : origin.port) == (game.port ?? 443),
              let prompt = message.body as? String, prompt.utf16.count <= 4096
        else { replyHandler(nil, "Unavailable"); return }
        #if canImport(FoundationModels)
        if #available(iOS 26, macOS 26, *), SystemLanguageModel.default.isAvailable {
            if prompt.isEmpty { replyHandler("ready", nil); return }
            Task {
                do {
                    let response = try await LanguageModelSession().respond(to: prompt)
                    replyHandler(response.content, nil)
                } catch { replyHandler(nil, "Unavailable") }
            }
            return
        }
        #endif
        replyHandler(nil, "Unavailable")
    }
}
