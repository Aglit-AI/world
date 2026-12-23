import AVFoundation
import UIKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        // Ambient: the game's sound follows the silent switch and mixes with music the player already has on.
        try? AVAudioSession.sharedInstance().setCategory(.ambient, mode: .default, options: [])
        return true
    }

    func application(_ application: UIApplication,
                     configurationForConnecting session: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default", sessionRole: session.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private var game: GameViewController?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        let address = Bundle.main.object(forInfoDictionaryKey: "AgliticaGameURL") as? String ?? ""
        let game = GameViewController(address: address)
        let window = UIWindow(windowScene: windowScene)
        window.backgroundColor = .black
        window.rootViewController = game
        window.makeKeyAndVisible()
        self.window = window
        self.game = game
    }

    // Leaving the app (home, a call, the control centre) pauses the world; the page saves itself as it goes hidden.
    func sceneWillResignActive(_ scene: UIScene) { game?.lifecycle("pause") }
    func sceneDidBecomeActive(_ scene: UIScene) { game?.lifecycle("resume") }
}
