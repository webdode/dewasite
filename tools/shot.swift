// Dewasite — screenshot tool (WKWebView, macOS)
// Usage: swift shot.swift jobs.tsv
// jobs.tsv lines: <url>\t<out.png>\t<width>\t<height>\t<delaySeconds>
import AppKit
import WebKit

struct Job { let url: URL; let out: String; let w: CGFloat; let h: CGFloat; let delay: Double; let css: String }

final class Shooter: NSObject, WKNavigationDelegate {
    var jobs: [Job]
    var window: NSWindow!
    var web: WKWebView!
    var current: Job?
    var finished = false

    init(jobs: [Job]) { self.jobs = jobs }

    func next() {
        guard !jobs.isEmpty else { NSApp.terminate(nil); return }
        let job = jobs.removeFirst()
        current = job
        finished = false
        let cfg = WKWebViewConfiguration()
        cfg.websiteDataStore = .nonPersistent()
        // hide the Dewasite demo badge + optional per-job CSS
        let css = ("#dws-badge{display:none!important}" + job.css).replacingOccurrences(of: "`", with: "")
        let js = "var s=document.createElement('style');s.textContent=`\(css)`;document.documentElement.appendChild(s);"
        cfg.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        let rect = NSRect(x: 0, y: 0, width: job.w, height: job.h)
        window = NSWindow(contentRect: rect, styleMask: [.borderless], backing: .buffered, defer: false)
        window.setFrameOrigin(NSPoint(x: -20000, y: -20000))
        web = WKWebView(frame: rect, configuration: cfg)
        if job.w < 600 {
            web.customUserAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"
        }
        web.navigationDelegate = self
        window.contentView = web
        window.orderFront(nil)
        if job.url.isFileURL {
            web.loadFileURL(job.url, allowingReadAccessTo: URL(fileURLWithPath: "/"))
        } else {
            web.load(URLRequest(url: job.url))
        }
        // hard timeout per job
        let token = job.out
        DispatchQueue.main.asyncAfter(deadline: .now() + 25) { [weak self] in
            guard let self = self, self.current?.out == token, !self.finished else { return }
            print("timeout -> snapshot anyway: \(token)")
            self.snap()
        }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard let job = current else { return }
        let token = job.out
        DispatchQueue.main.asyncAfter(deadline: .now() + job.delay) { [weak self] in
            guard let self = self, self.current?.out == token, !self.finished else { return }
            self.snap()
        }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        print("fail: \(error.localizedDescription)")
    }

    func snap() {
        guard let job = current else { return }
        finished = true
        let conf = WKSnapshotConfiguration()
        conf.rect = CGRect(x: 0, y: 0, width: job.w, height: job.h)
        conf.snapshotWidth = NSNumber(value: Double(job.w < 600 ? job.w * 2 : job.w))
        web.takeSnapshot(with: conf) { img, err in
            if let img = img, let tiff = img.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff),
               let png = rep.representation(using: .png, properties: [:]) {
                try? png.write(to: URL(fileURLWithPath: job.out))
                print("saved \(job.out)")
            } else {
                print("snapshot error \(job.out): \(String(describing: err))")
            }
            self.window.orderOut(nil)
            DispatchQueue.main.async { self.next() }
        }
    }
}

let args = CommandLine.arguments
let text = try! String(contentsOfFile: args[1], encoding: .utf8)
var jobs: [Job] = []
for line in text.split(separator: "\n") {
    let p = line.split(separator: "\t").map(String.init)
    if p.count < 5 { continue }
    let url = p[0].hasPrefix("http") ? URL(string: p[0])! : URL(fileURLWithPath: p[0])
    jobs.append(Job(url: url, out: p[1], w: CGFloat(Double(p[2])!), h: CGFloat(Double(p[3])!), delay: Double(p[4])!, css: p.count > 5 ? p[5] : ""))
}
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let shooter = Shooter(jobs: jobs)
DispatchQueue.main.async { shooter.next() }
app.run()
