import Foundation

/// Appends lines to the session log. Lines are buffered and written at least
/// every few seconds, so a crash or flat battery loses at most a few seconds.
final class LogWriter {
    let url: URL
    private let queue = DispatchQueue(label: "fi.osku.avmtracker.log")
    private var handle: FileHandle?
    private var buffer: [String] = []
    private var lastFlush = Date()

    init(url: URL) throws {
        self.url = url
        let fm = FileManager.default
        if !fm.fileExists(atPath: url.path) {
            _ = fm.createFile(atPath: url.path, contents: nil)
        }
        let h = try FileHandle(forWritingTo: url)
        try h.seekToEnd()
        handle = h
    }

    func write(_ line: JSONLine) {
        let text = line.text
        queue.async {
            self.buffer.append(text)
            if self.buffer.count >= 400 || Date().timeIntervalSince(self.lastFlush) >= 5 {
                self.flushOnQueue()
            }
        }
    }

    /// Called from a timer so quiet periods are still saved.
    func flushIfDue() {
        queue.async {
            if Date().timeIntervalSince(self.lastFlush) >= 5 { self.flushOnQueue() }
        }
    }

    func flush() {
        queue.sync { flushOnQueue() }
    }

    func close() {
        queue.sync {
            flushOnQueue()
            try? handle?.synchronize()
            try? handle?.close()
            handle = nil
        }
    }

    private func flushOnQueue() {
        lastFlush = Date()
        guard !buffer.isEmpty, let h = handle else { return }
        let data = Data((buffer.joined(separator: "\n") + "\n").utf8)
        buffer.removeAll(keepingCapacity: true)
        do {
            try h.write(contentsOf: data)
        } catch {
            // Disk full or file gone: keep going, the live session matters more.
        }
    }
}
