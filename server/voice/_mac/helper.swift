// Aglit World — helper.swift
// Asks Apple's on-device model (FoundationModels, macOS 26 or later) for one short reply at a time. engine.mjs starts it and talks
// to it in lines of JSON over stdin and stdout. It has no tools, opens no files, uses no network and writes nothing down.
//   in   {"id":1,"system":"…","turns":[["said","answered"]],"text":"…","max":110,"temperature":0.7}   {"cancel":1}   {"warm":true}
//   out  {"live":true,"why":""}   {"id":1,"text":"everything so far"}   {"id":1,"end":"ok|refused|busy|error|cancelled","why":"what macOS said, with error and busy"}
import Foundation
import FoundationModels

struct Order: Decodable, Sendable {
  var id: Int?, system: String?, turns: [[String]]?, text: String?, max: Int?, temperature: Double?
  var cancel: Int?, warm: Bool?
}

func put(_ fields: [String: Any]) {
  guard var line = try? JSONSerialization.data(withJSONObject: fields) else { return }
  line.append(10)
  FileHandle.standardOutput.write(line)      // one write per line, unbuffered
}

func part(_ s: String) -> [Transcript.Segment] { [.text(Transcript.TextSegment(content: s))] }

/// The errors of macOS 26 and 27 are different types with the same case names, so the name decides.
func outcome(_ error: Error) -> String {
  if error is CancellationError { return "cancelled" }
  switch Mirror(reflecting: error).children.first?.label ?? String(describing: error) {
  case "guardrailViolation", "refusal", "unsupportedLanguageOrLocale": return "refused"
  case "rateLimited", "concurrentRequests": return "busy"
  default: return "error"
  }
}

/// What macOS said, from the outermost error to the innermost, and whether this Mac is short of memory:
/// then macOS refuses the model (ModelManagerError 1013) and tells the cause only to its own log.
func reason(_ error: Error) -> String {
  var parts: [String] = [], next: Error? = error
  while let e = next, parts.count < 8 {
    let n = e as NSError, told = (n.userInfo[NSDebugDescriptionErrorKey] as? String) ?? (n.userInfo[NSLocalizedFailureReasonErrorKey] as? String) ?? ""
    let name = String(describing: e), short = name.hasPrefix("Error Domain") ? "" : name
    parts.append(String((n.domain.split(separator: ".").last.map(String.init) ?? "") .prefix(40)) + " " + String(n.code) + (short.isEmpty ? "" : " " + String(short.prefix(120))) + (told.isEmpty ? "" : " " + String(told.prefix(120))))
    next = n.underlyingErrors.first
  }
  var level: Int32 = 0, size = MemoryLayout<Int32>.size
  if sysctlbyname("kern.memorystatus_vm_pressure_level", &level, &size, nil, 0) == 0 { parts[0] = "memory " + (level >= 4 ? "critical" : level >= 2 ? "short" : "fine") + "; " + parts[0] }
  return parts.joined(separator: " < ")
}

/// macOS unloads the model as soon as no session is open, and loading it again can take most of a minute on a busy Mac. So one session
/// stays open while people talk, and for 90 seconds after the last word; then the memory goes back.
actor Keeper {
  private var held: LanguageModelSession?, uses = 0
  func use() {
    if held == nil { held = LanguageModelSession(); held?.prewarm() }
    uses += 1; let mine = uses
    Task { try? await Task.sleep(for: .seconds(90)); self.drop(mine) }
  }
  private func drop(_ n: Int) { if n == uses { held = nil } }
}

func answer(_ o: Order, _ id: Int) async {
  // a fresh session for every reply: only what the game server sent, and no tools
  var entries: [Transcript.Entry] = [.instructions(Transcript.Instructions(segments: part(o.system ?? ""), toolDefinitions: []))]
  for t in o.turns ?? [] where t.count == 2 {
    entries.append(.prompt(Transcript.Prompt(segments: part(t[0]))))
    entries.append(.response(Transcript.Response(assetIDs: [], segments: part(t[1]))))
  }
  let session = LanguageModelSession(tools: [], transcript: Transcript(entries: entries))
  let options = GenerationOptions(temperature: o.temperature ?? 0.7, maximumResponseTokens: min(o.max ?? 110, 200))
  do {
    var last = ""
    for try await part in session.streamResponse(to: o.text ?? "", options: options) {
      if Task.isCancelled { break }
      if part.content != last { last = part.content; put(["id": id, "text": last]) }
    }
    if !Task.isCancelled && last.isEmpty { put(["id": id, "end": "error", "why": "an empty answer"]) }
    else { put(["id": id, "end": Task.isCancelled ? "cancelled" : "ok"]) }
  } catch {
    let end = Task.isCancelled ? "cancelled" : outcome(error)
    // a refusal is told without its text, which may quote the player
    put(end == "error" || end == "busy" ? ["id": id, "end": end, "why": reason(error)] : ["id": id, "end": end])
  }
}

@main struct Helper {
  static func main() async {
    let model = SystemLanguageModel.default
    switch model.availability {
    case .available: put(["live": true, "why": ""])
    case .unavailable(let reason): put(["live": false, "why": String(describing: reason)]); return
    @unknown default: put(["live": false, "why": "unknown"]); return
    }
    let keeper = Keeper()
    var running: (id: Int, task: Task<Void, Never>)?
    do {
      for try await line in FileHandle.standardInput.bytes.lines {
        guard let o = try? JSONDecoder().decode(Order.self, from: Data(line.utf8)) else { continue }
        if o.warm == true { await keeper.use() }
        else if let id = o.cancel { if running?.id == id { running?.task.cancel() } }
        else if let id = o.id {
          if let r = running { await r.task.value }        // one reply at a time, always
          await keeper.use()
          running = (id, Task { await answer(o, id); await keeper.use() })
        }
      }
    } catch {}
    running?.task.cancel()                                 // stdin closed: the game server is gone, and so is this
  }
}
