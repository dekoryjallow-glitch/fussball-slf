// Game Center: Anmeldung, Punkte melden, Rangliste zeigen. Kleines eigenes Capacitor-Plugin ohne Fremdpakete.
// Die Ranglisten werden in App Store Connect angelegt (IDs: nolook.daily und nolook.week, siehe app/README.md).
import UIKit
import GameKit
import Capacitor

class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(GameCenterPlugin())
        bridge?.registerPluginInstance(ShareCardPlugin())
    }
}

@objc(GameCenterPlugin)
public class GameCenterPlugin: CAPPlugin, CAPBridgedPlugin, GKGameCenterControllerDelegate {
    public let identifier = "GameCenterPlugin"
    public let jsName = "GameCenter"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "signIn", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "submitScore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "showLeaderboard", returnType: CAPPluginReturnPromise)
    ]

    private var waiting: [CAPPluginCall] = []
    private var handlerSet = false

    @objc func signIn(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if GKLocalPlayer.local.isAuthenticated { return call.resolve(self.playerInfo()) }
            // GameKit ruft den Handler nur nach dem Setzen und bei Änderungen auf
            if self.handlerSet && self.waiting.isEmpty { return call.resolve(self.playerInfo()) }
            self.waiting.append(call)
            if self.handlerSet { return }
            self.handlerSet = true
            GKLocalPlayer.local.authenticateHandler = { [weak self] viewController, _ in
                guard let self = self else { return }
                if let viewController = viewController {
                    self.bridge?.viewController?.present(viewController, animated: true)
                    return
                }
                let info = self.playerInfo()
                self.waiting.forEach { $0.resolve(info) }
                self.waiting = []
            }
        }
    }

    private func playerInfo() -> PluginCallResultData {
        let player = GKLocalPlayer.local
        return ["signedIn": player.isAuthenticated, "name": player.isAuthenticated ? player.displayName : ""]
    }

    @objc func submitScore(_ call: CAPPluginCall) {
        guard let id = call.getString("leaderboard"), let score = call.getInt("score") else { return call.reject("leaderboard und score fehlen") }
        guard GKLocalPlayer.local.isAuthenticated else { return call.reject("nicht angemeldet") }
        GKLeaderboard.submitScore(score, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [id]) { error in
            if let error = error { call.reject(error.localizedDescription) } else { call.resolve() }
        }
    }

    @objc func showLeaderboard(_ call: CAPPluginCall) {
        guard let id = call.getString("leaderboard") else { return call.reject("leaderboard fehlt") }
        DispatchQueue.main.async {
            guard GKLocalPlayer.local.isAuthenticated else { return call.reject("nicht angemeldet") }
            if #available(iOS 18.0, *) {
                GKAccessPoint.shared.trigger(leaderboardID: id, playerScope: .global, timeScope: .allTime) {}
            } else {
                let board = GKGameCenterViewController(leaderboardID: id, playerScope: .global, timeScope: .allTime)
                board.gameCenterDelegate = self
                self.bridge?.viewController?.present(board, animated: true)
            }
            call.resolve()
        }
    }

    public func gameCenterViewControllerDidFinish(_ gameCenterViewController: GKGameCenterViewController) {
        gameCenterViewController.dismiss(animated: true)
    }
}
