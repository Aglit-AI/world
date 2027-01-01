// swift tools/compare-world.swift before.png after.png pair.jpg reference.jpg
// Keep the original captures. No cropping, generated pixels or network uploads.
import AppKit
func fail(_ s:String) -> Never { FileHandle.standardError.write(Data((s+"\n").utf8)); exit(1) }
let args=CommandLine.arguments
guard (4...5).contains(args.count), args[3].lowercased().hasSuffix(".jpg") else { fail("Expected before after output.jpg reference.jpg") }
func read(_ file:String) -> CGImage {
    guard let source = CGImageSourceCreateWithURL(URL(fileURLWithPath:file) as CFURL,nil),
          let image = CGImageSourceCreateImageAtIndex(source,0,nil) else { fail("Unreadable capture") }
    return image
}
let a=read(args[1]), b=read(args[2])
guard a.width==b.width, a.height==b.height else { fail("Capture both views at the same resolution") }
guard try Data(contentsOf:URL(fileURLWithPath:args[1])) != Data(contentsOf:URL(fileURLWithPath:args[2])) else {fail("Identical captures")}
let scale=min(1,1280.0/Double(a.width),1440.0/Double(a.height))
let w=Int(Double(a.width)*scale), h=Int(Double(a.height)*scale)
let inferred = args.count == 5 && args[4] == "--inferred"
let refPath = args.count == 5 ? args[4] : URL(fileURLWithPath:args[3]).deletingLastPathComponent().appendingPathComponent("reference.jpg").path
guard inferred || FileManager.default.fileExists(atPath:refPath) else {
    fail("Include the photo, plan or aerial used for this view as argument 4. Use --inferred only when none exists.")
}
if !inferred {
    let source = try Data(contentsOf:URL(fileURLWithPath:refPath))
    for path in args[1...2] {
        guard try Data(contentsOf:URL(fileURLWithPath:path)) != source else { fail("Reference must differ from gameplay") }
    }
}
let reference = inferred ? nil : read(refPath)
let header = inferred ? 48 : h+56
let totalHeight = h+52+header
guard w>0,h>0,let ctx=CGContext(data:nil,width:2*w+4,height:totalHeight,bitsPerComponent:8,bytesPerRow:0,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue) else { fail("Invalid dimensions") }
ctx.setFillColor(CGColor(gray:0.1,alpha:1))
ctx.fill(CGRect(x:0,y:0,width:2*w+4,height:totalHeight))
ctx.interpolationQuality = .high
NSGraphicsContext.current=NSGraphicsContext(cgContext:ctx,flipped:false)
if inferred {
    ("INFERRED · NO VISUAL REFERENCE" as NSString).draw(at:NSPoint(x:12,y:totalHeight-41),withAttributes:[.font:NSFont.boldSystemFont(ofSize:24),.foregroundColor:NSColor.white])
}
if let ref = reference {
    let fit = min(Double(2*w+4)/Double(ref.width),Double(h)/Double(ref.height))
    let rw = Double(ref.width)*fit, rh = Double(ref.height)*fit
    ctx.setFillColor(CGColor(gray:1,alpha:1))
    ctx.fill(CGRect(x:(Double(2*w+4)-rw)/2,y:Double(h+56)+(Double(h)-rh)/2,width:rw,height:rh))
    ctx.draw(ref,in:CGRect(x:(Double(2*w+4)-rw)/2,y:Double(h+56)+(Double(h)-rh)/2,width:rw,height:rh))
    ("REFERENCE" as NSString).draw(at:NSPoint(x:12,y:totalHeight-41),withAttributes:[.font:NSFont.boldSystemFont(ofSize:24),.foregroundColor:NSColor.white])
}
for (x,img,label) in [(0,a,"BEFORE"),(w+4,b,"AFTER")] {
    ctx.draw(img,in:CGRect(x:x,y:0,width:w,height:h))
    (label as NSString).draw(at:NSPoint(x:x+12,y:h+11),withAttributes:[.font:NSFont.boldSystemFont(ofSize:24),.foregroundColor:NSColor.white])
}
guard let image=ctx.makeImage() else {fail("Encoding failed")}
let bitmap=NSBitmapImageRep(cgImage:image)
// Keep enough room for base64 and envelope metadata inside the 4 MiB relay budget.
for quality in [0.94,0.86,0.76,0.66] {
    if let data=bitmap.representation(using:.jpeg,properties:[.compressionFactor:quality]), data.count <= 2800000 {
        try data.write(to:URL(fileURLWithPath:args[3]),options:.withoutOverwriting)
        exit(0)
    }
}
fail("Preview too large. Retain originals and try smaller matched captures.")
