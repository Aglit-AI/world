// Generate only the platform's icon set from the same vector artwork as the web game.
import AppKit
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
let ios = args[1] == "ios"
let source = try String(contentsOfFile: args[2], encoding: .utf8)
let catalog = URL(fileURLWithPath: args[3]).appendingPathComponent("World.xcassets")
let icons = catalog.appendingPathComponent("WorldIcon.appiconset")
try FileManager.default.createDirectory(at: icons, withIntermediateDirectories: true)
let info: [String: Any] = ["version": 1, "author": "xcode"]
try JSONSerialization.data(withJSONObject: ["info": info]).write(to: catalog.appendingPathComponent("Contents.json"))

// iOS masks the icon itself. Keep the Mac tile and leave room for its transparent margins.
let vector = ios ? source.replacingOccurrences(of: "rx=\"224\"", with: "rx=\"0\"") : source
guard let image = NSImage(data: Data(vector.utf8)) else { fatalError("Cannot read World favicon") }
var entries: [[String: String]] = []
for size in (ios ? [1024] : [16, 32, 128, 256, 512]) {
    for scale in (ios ? [1] : [1, 2]) {
        let pixels = size * scale
        let context = CGContext(data: nil, width: pixels, height: pixels, bitsPerComponent: 8,
            bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!,
            bitmapInfo: (ios ? CGImageAlphaInfo.noneSkipLast : .premultipliedLast).rawValue)!
        let rect = NSRect(x: 0, y: 0, width: pixels, height: pixels)
        let inset: CGFloat = ios ? 0 : (CGFloat(pixels) * 0.10).rounded()
        NSGraphicsContext.saveGraphicsState()
        NSGraphicsContext.current = NSGraphicsContext(cgContext: context, flipped: false)
        image.draw(in: rect.insetBy(dx: inset, dy: inset))
        NSGraphicsContext.restoreGraphicsState()
        let filename = "world-\(size)@\(scale)x.png"
        let png = CGImageDestinationCreateWithURL(icons.appendingPathComponent(filename) as CFURL, UTType.png.identifier as CFString, 1, nil)!
        CGImageDestinationAddImage(png, context.makeImage()!, nil)
        guard CGImageDestinationFinalize(png) else { fatalError("Cannot write \(filename)") }
        var entry = ["filename": filename, "size": "\(size)x\(size)", "idiom": ios ? "universal" : "mac"]
        if ios { entry["platform"] = "ios" } else { entry["scale"] = "\(scale)x" }
        entries.append(entry)
    }
}
try JSONSerialization.data(withJSONObject: ["info": info, "images": entries]).write(to: icons.appendingPathComponent("Contents.json"))
