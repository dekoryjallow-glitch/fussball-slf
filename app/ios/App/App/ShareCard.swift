// Teilen mit Bild und eigener Vorschau im iOS-Teilen-Blatt, dazu Einladungslinks nolook://liga/CODE.
import UIKit
import LinkPresentation
import Capacitor

@objc(ShareCardPlugin)
public class ShareCardPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ShareCardPlugin"
    public let jsName = "ShareCard"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "share", returnType: CAPPluginReturnPromise)
    ]

    override public func load() {
        NotificationCenter.default.addObserver(self, selector: #selector(opened(_:)), name: .capacitorOpenURL, object: nil)
    }

    @objc private func opened(_ notification: Notification) {
        guard let info = notification.object as? [String: Any], let url = info["url"] as? URL, url.scheme == "nolook" else { return }
        notifyListeners("link", data: ["url": url.absoluteString], retainUntilConsumed: true)
    }

    @objc func share(_ call: CAPPluginCall) {
        guard let base64 = call.getString("image"), let data = Data(base64Encoded: base64), let image = UIImage(data: data) else {
            return call.reject("Bild fehlt")
        }
        let text = call.getString("text") ?? ""
        let title = call.getString("title") ?? "NO LOOK"
        let file = FileManager.default.temporaryDirectory.appendingPathComponent("no-look.png")
        do { try data.write(to: file) } catch { return call.reject(error.localizedDescription) }
        DispatchQueue.main.async {
            guard let host = self.bridge?.viewController else { return call.reject("kein Fenster") }
            let sheet = UIActivityViewController(activityItems: [CardItem(file: file, image: image, title: title), text], applicationActivities: nil)
            sheet.popoverPresentationController?.sourceView = host.view
            sheet.popoverPresentationController?.sourceRect = CGRect(x: host.view.bounds.midX, y: host.view.bounds.maxY - 80, width: 1, height: 1)
            sheet.completionWithItemsHandler = { _, completed, _, _ in call.resolve(["completed": completed]) }
            host.present(sheet, animated: true)
        }
    }
}

// Liefert die Bilddatei und die Vorschau (Titel und Bild statt des grauen Text-Symbols)
private final class CardItem: NSObject, UIActivityItemSource {
    private let file: URL
    private let image: UIImage
    private let title: String

    init(file: URL, image: UIImage, title: String) {
        self.file = file
        self.image = image
        self.title = title
    }

    func activityViewControllerPlaceholderItem(_ activityViewController: UIActivityViewController) -> Any { image }

    func activityViewController(_ activityViewController: UIActivityViewController, itemForActivityType activityType: UIActivity.ActivityType?) -> Any? { file }

    func activityViewControllerLinkMetadata(_ activityViewController: UIActivityViewController) -> LPLinkMetadata? {
        let metadata = LPLinkMetadata()
        metadata.title = title
        metadata.iconProvider = NSItemProvider(object: image)
        metadata.imageProvider = NSItemProvider(object: image)
        return metadata
    }
}
