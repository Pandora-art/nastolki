// «Настолки» — нативная оболочка macOS (WKWebView).
// Загружает один файл index.html из Resources, показывает окно и даёт странице мост
// window.nastolki.saveFile — системное окно «Сохранить как…» и запись PDF.
// Никаких сетевых запросов: страница локальная, всё считается в JavaScript.

import Cocoa
import WebKit
import UniformTypeIdentifiers

let APP_NAME = "Настолки"
let APP_VERSION = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "1.0.0"

final class Bridge: NSObject, WKScriptMessageHandler {
    weak var webView: WKWebView?
    weak var window: NSWindow?

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any] else { return }
        if let action = body["action"] as? String, let path = body["path"] as? String {
            let url = URL(fileURLWithPath: path)
            if action == "open", FileManager.default.fileExists(atPath: path) {
                NSWorkspace.shared.open(url)
            } else if action == "show" {
                NSWorkspace.shared.activateFileViewerSelecting([url])
            }
            return
        }
        guard let id = body["id"] as? String,
              let name = body["name"] as? String,
              let base64 = body["base64"] as? String,
              let data = Data(base64Encoded: base64) else { return }
        if let forced = ProcessInfo.processInfo.environment["NASTOLKI_SMOKE_SAVE"], !forced.isEmpty {
            do {
                try data.write(to: URL(fileURLWithPath: forced))
                self.reply(id, ["saved": true, "path": forced])
            } catch {
                self.reply(id, ["saved": false, "error": error.localizedDescription])
            }
            return
        }
        let safeName = name.replacingOccurrences(of: "/", with: "-").replacingOccurrences(of: ":", with: "-")
        let panel = NSSavePanel()
        panel.title = "Сохранить игру"
        panel.nameFieldStringValue = safeName
        panel.canCreateDirectories = true
        panel.allowedContentTypes = [.pdf]
        let finish: (NSApplication.ModalResponse) -> Void = { response in
            guard response == .OK, let url = panel.url else {
                self.reply(id, ["saved": false])
                return
            }
            do {
                try data.write(to: url)
                self.reply(id, ["saved": true, "path": url.path])
            } catch {
                self.reply(id, ["saved": false, "error": "Не удалось записать файл: \(error.localizedDescription)"])
            }
        }
        if let win = window {
            panel.beginSheetModal(for: win, completionHandler: finish)
        } else {
            finish(panel.runModal())
        }
    }

    private func reply(_ id: String, _ result: [String: Any]) {
        guard let json = try? JSONSerialization.data(withJSONObject: result),
              let text = String(data: json, encoding: .utf8) else { return }
        let js = "window.__nastolkiResult && window.__nastolkiResult(\(jsString(id)), \(text));"
        webView?.evaluateJavaScript(js, completionHandler: nil)
    }

    private func jsString(_ s: String) -> String {
        let escaped = s.replacingOccurrences(of: "\\", with: "\\\\").replacingOccurrences(of: "\"", with: "\\\"")
        return "\"" + escaped + "\""
    }
}

final class AppDelegate: NSObject, NSApplicationDelegate, WKNavigationDelegate {
    var window: NSWindow!
    var webView: WKWebView!
    let bridge = Bridge()

    func applicationDidFinishLaunching(_ notification: Notification) {
        buildMenu()

        let config = WKWebViewConfiguration()
        config.websiteDataStore = .nonPersistent()
        let controller = WKUserContentController()
        controller.add(bridge, name: "nastolki")
        controller.addUserScript(WKUserScript(source: Self.injected, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.userContentController = controller

        webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = self
        bridge.webView = webView

        let rect = NSRect(x: 0, y: 0, width: 1360, height: 880)
        window = NSWindow(contentRect: rect, styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        window.title = APP_NAME
        window.minSize = NSSize(width: 1000, height: 680)
        window.contentView = webView
        window.center()
        window.setFrameAutosaveName("NastolkiMainWindow")
        window.makeKeyAndOrderFront(nil)
        bridge.window = window

        guard let html = Bundle.main.url(forResource: "index", withExtension: "html") else {
            fail("В приложении нет index.html")
            return
        }
        webView.loadFileURL(html, allowingReadAccessTo: html.deletingLastPathComponent())
        NSApp.activate(ignoringOtherApps: true)
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        runSmokeIfNeeded()
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        fail("Не удалось открыть интерфейс: \(error.localizedDescription)")
    }

    private func fail(_ message: String) {
        let alert = NSAlert()
        alert.messageText = APP_NAME
        alert.informativeText = message
        alert.runModal()
        NSApp.terminate(nil)
    }

    // ───── проверочный режим (для автотестов) ─────
    private func runSmokeIfNeeded() {
        let env = ProcessInfo.processInfo.environment
        let out = env["NASTOLKI_SMOKE_PNG"] ?? env["NASTOLKI_SMOKE_REPORT"]
        guard let out = out, !out.isEmpty else { return }

        func report() {
            let script = """
            (() => {
              const cards = document.querySelectorAll('.card').length;
              const sections = document.querySelectorAll('#section-switch button').length;
              return JSON.stringify({
                title: document.title,
                ready: document.readyState,
                cards, sections,
                game: document.querySelector('#game-name')?.textContent || '',
                pages: document.querySelectorAll('.page-card').length,
                bridge: typeof window.nastolki,
                bridgeKeys: window.nastolki ? Object.keys(window.nastolki) : [],
                version: window.nastolki ? window.nastolki.version : null
              });
            })()
            """
            self.webView.evaluateJavaScript(script) { result, error in
                let data: [String: Any] = ["js": result as? String ?? "", "error": error?.localizedDescription ?? ""]
                if let json = try? JSONSerialization.data(withJSONObject: data, options: [.prettyPrinted]),
                   let text = String(data: json, encoding: .utf8) {
                    try? text.write(toFile: out.hasSuffix(".png") ? out + ".json" : out, atomically: true, encoding: .utf8)
                }
                if out.hasSuffix(".png") {
                    self.webView.takeSnapshot(with: WKSnapshotConfiguration()) { image, _ in
                        if let image = image, let tiff = image.tiffRepresentation,
                           let rep = NSBitmapImageRep(data: tiff),
                           let png = rep.representation(using: .png, properties: [:]) {
                            try? png.write(to: URL(fileURLWithPath: out))
                        }
                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { NSApp.terminate(nil) }
                    }
                } else {
                    NSApp.terminate(nil)
                }
            }
        }

        func runSteps(_ steps: [String], done: @escaping () -> Void) {
            guard let first = steps.first else { done(); return }
            let js = "document.querySelector('" + first.replacingOccurrences(of: "'", with: "\\'") + "')?.click();"
            self.webView.evaluateJavaScript(js, completionHandler: nil)
            DispatchQueue.main.asyncAfter(deadline: .now() + (steps.count > 1 ? 1.6 : 6.0)) {
                runSteps(Array(steps.dropFirst()), done: done)
            }
        }

        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) {
            let raw = ProcessInfo.processInfo.environment["NASTOLKI_SMOKE_CLICK"] ?? ""
            let steps = raw.split(separator: "|").map(String.init).filter { !$0.isEmpty }
            if steps.isEmpty { report() }
            else { runSteps(steps, done: report) }
        }
    }

    // ───── меню ─────
    private func buildMenu() {
        let main = NSMenu()
        let appItem = NSMenuItem()
        main.addItem(appItem)
        let appMenu = NSMenu()
        appItem.submenu = appMenu
        appMenu.addItem(withTitle: "О программе \(APP_NAME)", action: #selector(showAbout), keyEquivalent: "")
        appMenu.addItem(.separator())
        appMenu.addItem(withTitle: "Скрыть \(APP_NAME)", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        appMenu.addItem(withTitle: "Выйти из \(APP_NAME)", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")

        let editItem = NSMenuItem()
        main.addItem(editItem)
        let edit = NSMenu(title: "Правка")
        editItem.submenu = edit
        edit.addItem(withTitle: "Отменить", action: Selector(("undo:")), keyEquivalent: "z")
        edit.addItem(withTitle: "Повторить", action: Selector(("redo:")), keyEquivalent: "Z")
        edit.addItem(.separator())
        edit.addItem(withTitle: "Вырезать", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
        edit.addItem(withTitle: "Копировать", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
        edit.addItem(withTitle: "Вставить", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
        edit.addItem(withTitle: "Выделить всё", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")

        let viewItem = NSMenuItem()
        main.addItem(viewItem)
        let view = NSMenu(title: "Вид")
        viewItem.submenu = view
        view.addItem(withTitle: "Увеличить", action: #selector(zoomIn), keyEquivalent: "+")
        view.addItem(withTitle: "Уменьшить", action: #selector(zoomOut), keyEquivalent: "-")
        view.addItem(withTitle: "Обычный масштаб", action: #selector(zoomReset), keyEquivalent: "0")
        view.addItem(.separator())
        view.addItem(withTitle: "Во весь экран", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")

        let helpItem = NSMenuItem()
        main.addItem(helpItem)
        let help = NSMenu(title: "Справка")
        helpItem.submenu = help
        help.addItem(withTitle: "Как печатать…", action: #selector(showPrintHelp), keyEquivalent: "")

        NSApp.mainMenu = main
    }

    @objc private func showAbout() {
        NSApp.orderFrontStandardAboutPanel(options: [
            .applicationName: APP_NAME,
            .applicationVersion: APP_VERSION,
            .credits: NSAttributedString(string: "Настольные игры для печати на А4 и на термопринтере.\nРаботает без интернета. © 2026 Настолки, лицензия MIT."),
        ])
    }

    @objc private func showPrintHelp() {
        webView.evaluateJavaScript("document.querySelector('#btn-print-help')?.click();", completionHandler: nil)
    }

    @objc private func zoomIn() { setZoom((webView.pageZoom) + 0.1) }
    @objc private func zoomOut() { setZoom((webView.pageZoom) - 0.1) }
    @objc private func zoomReset() { setZoom(1.0) }
    private func setZoom(_ value: CGFloat) {
        webView.pageZoom = min(2.5, max(0.5, value))
    }

    // ───── мост для страницы ─────
    static let injected = """
    window.nastolki = {
      version: "\(APP_VERSION)",
      platform: "darwin",
      saveFile(file) {
        return new Promise((resolve) => {
          try {
            const id = String(Date.now()) + Math.random().toString(16).slice(2);
            window.__nastolkiResolve = window.__nastolkiResolve || {};
            window.__nastolkiResolve[id] = resolve;
            const bytes = file.bytes;
            let bin = '';
            const chunk = 0x8000;
            for (let i = 0; i < bytes.length; i += chunk) {
              bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
            }
            window.webkit.messageHandlers.nastolki.postMessage({
              id: id,
              name: String(file.name || 'игра.pdf'),
              mime: String(file.mime || 'application/pdf'),
              base64: btoa(bin)
            });
          } catch (e) { resolve({ saved: false, error: String(e) }); }
        });
      },
      showInFolder(path) {
        window.webkit.messageHandlers.nastolki.postMessage({ action: 'show', path: String(path) });
        return Promise.resolve(true);
      },
      openFile(path) {
        window.webkit.messageHandlers.nastolki.postMessage({ action: 'open', path: String(path) });
        return Promise.resolve(true);
      }
    };
    window.__nastolkiResult = function (id, result) {
      const r = window.__nastolkiResolve && window.__nastolkiResolve[id];
      if (r) { delete window.__nastolkiResolve[id]; r(result); }
    };
    """
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
