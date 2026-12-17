import SwiftUI

/// HTML CMS → `AttributedString`, không qua `NSAttributedString`/UIKit.
/// Hỗ trợ: b/strong (đậm), u, br, p/div (xuống dòng), li (•), a (link), span có `color:` và `font-size:`.
/// Chữ nghiêng bị bỏ vì bộ phông V5 không có nghiêng. Entity: thập phân/thập lục và bảng tên thông dụng.
enum SUIHTML {
    static func containsHTML(_ text: String) -> Bool {
        text.range(of: "<[^>]+>|&#?[a-zA-Z0-9]+;", options: .regularExpression) != nil
    }

    static func attributed(_ html: String, style: SUITextStyle, color: Color) -> AttributedString {
        guard containsHTML(html) else { return base(html, style, color) }

        struct State {
            var bold = false, underline = false
            var color: Color?
            var size: SUIFontSize?
            var link: URL?
        }
        var stack: [(tag: String, state: State)] = []
        var state = State()
        var result = AttributedString()
        var pendingBreak = false

        func append(_ text: String) {
            guard !text.isEmpty else { return }
            if pendingBreak, !result.characters.isEmpty { result.append(AttributedString("\n")) }
            pendingBreak = false
            var piece = AttributedString(text)
            piece.font = .sui(state.bold ? .bold : style.weight, size: state.size ?? style.size)
            piece.foregroundColor = state.color ?? color
            if state.underline { piece.underlineStyle = .single }
            if let link = state.link { piece.link = link }
            result.append(piece)
        }

        let scanner = Scanner(string: html)
        scanner.charactersToBeSkipped = nil
        while !scanner.isAtEnd {
            if let text = scanner.scanUpToString("<") {
                append(decode(text.replacingOccurrences(of: "\n", with: " ")))
            }
            guard scanner.scanString("<") != nil else { continue }
            let raw = scanner.scanUpToString(">") ?? ""
            _ = scanner.scanString(">")
            let isClosing = raw.hasPrefix("/")
            let body = raw.trimmingCharacters(in: CharacterSet(charactersIn: "/ "))
            let tag = body.split(separator: " ").first.map { String($0).lowercased() } ?? ""

            if isClosing {
                if let index = stack.lastIndex(where: { $0.tag == tag }) {
                    state = stack[index].state
                    stack.removeSubrange(index...)
                }
                if ["p", "div", "li", "h1", "h2", "h3", "h4"].contains(tag) { pendingBreak = true }
                continue
            }
            switch tag {
            case "br":
                result.append(AttributedString("\n"))
                pendingBreak = false
                continue
            case "li":
                if !result.characters.isEmpty { pendingBreak = true }
                append("• ")
            case "p", "div", "h1", "h2", "h3", "h4":
                if !result.characters.isEmpty { pendingBreak = true }
            default: break
            }
            if raw.hasSuffix("/") { continue }
            stack.append((tag, state))
            switch tag {
            case "b", "strong", "h1", "h2", "h3", "h4": state.bold = true
            case "u": state.underline = true
            case "a":
                if let href = attribute("href", in: raw), let url = URL(string: href) { state.link = url }
            case "span", "font", "p", "div":
                if let css = attribute("style", in: raw) {
                    if let value = cssValue("color", in: css), let parsed = parseColor(value) { state.color = parsed }
                    if let value = cssValue("font-size", in: css), let px = Double(value.filter { $0.isNumber || $0 == "." }) {
                        state.size = nearest(CGFloat(px), preferring: style.size)
                    }
                    if let value = cssValue("font-weight", in: css), value == "bold" || (Int(value) ?? 0) >= 600 { state.bold = true }
                }
            default: break
            }
        }
        return result
    }

    private static func base(_ text: String, _ style: SUITextStyle, _ color: Color) -> AttributedString {
        var out = AttributedString(text)
        out.font = .sui(style.weight, size: style.size)
        out.foregroundColor = color
        return out
    }

    private static func attribute(_ name: String, in tag: String) -> String? {
        guard let range = tag.range(of: "\(name)\\s*=\\s*(\"[^\"]*\"|'[^']*')", options: [.regularExpression, .caseInsensitive]) else { return nil }
        let match = String(tag[range])
        guard let eq = match.firstIndex(of: "=") else { return nil }
        return String(match[match.index(after: eq)...]).trimmingCharacters(in: CharacterSet(charactersIn: " \"'"))
    }

    private static func cssValue(_ name: String, in css: String) -> String? {
        for declaration in css.split(separator: ";") {
            let parts = declaration.split(separator: ":", maxSplits: 1).map { $0.trimmingCharacters(in: .whitespaces) }
            if parts.count == 2, parts[0].lowercased() == name { return parts[1].lowercased() }
        }
        return nil
    }

    private static func parseColor(_ value: String) -> Color? {
        if value.hasPrefix("#") { return Color(hex: value) }
        guard value.hasPrefix("rgb") else { return nil }
        let numbers = value.split(whereSeparator: { !$0.isNumber && $0 != "." }).compactMap { Double($0) }
        guard numbers.count >= 3 else { return nil }
        return Color(.sRGB, red: numbers[0] / 255, green: numbers[1] / 255, blue: numbers[2] / 255, opacity: numbers.count > 3 ? numbers[3] : 1)
    }

    /// Cỡ chữ CMS khai báo → bậc gần nhất của V5; không khai báo thì giữ cỡ của style.
    private static func nearest(_ px: CGFloat, preferring preferred: SUIFontSize) -> SUIFontSize {
        let all: [SUIFontSize] = [.xl6, .xl5, .xl4, .xl3, .xl2, .xl, .lg, .md, .sm, .xs, .xxs]
        // HTML mặc định 12px nghĩa là CMS không khai báo.
        if px == 12 { return preferred }
        return all.min { abs($0.rawValue - px) < abs($1.rawValue - px) } ?? preferred
    }

    private static let named: [String: String] = [
        "nbsp": "\u{00A0}", "amp": "&", "lt": "<", "gt": ">", "quot": "\"", "apos": "'", "copy": "©", "reg": "®",
        "agrave": "à", "aacute": "á", "acirc": "â", "atilde": "ã", "egrave": "è", "eacute": "é", "ecirc": "ê",
        "igrave": "ì", "iacute": "í", "ograve": "ò", "oacute": "ó", "ocirc": "ô", "otilde": "õ",
        "ugrave": "ù", "uacute": "ú", "yacute": "ý", "Agrave": "À", "Aacute": "Á", "Acirc": "Â", "Atilde": "Ã",
        "Egrave": "È", "Eacute": "É", "Ecirc": "Ê", "Igrave": "Ì", "Iacute": "Í", "Ograve": "Ò", "Oacute": "Ó",
        "Ocirc": "Ô", "Otilde": "Õ", "Ugrave": "Ù", "Uacute": "Ú", "Yacute": "Ý", "ndash": "–", "mdash": "—",
        "hellip": "…", "bull": "•", "laquo": "«", "raquo": "»"
    ]

    static func decode(_ text: String) -> String {
        guard text.contains("&") else { return text }
        var out = ""
        var index = text.startIndex
        while index < text.endIndex {
            if text[index] == "&", let semi = text[index...].firstIndex(of: ";"), text.distance(from: index, to: semi) <= 10 {
                let entity = String(text[text.index(after: index)..<semi])
                var replacement: String?
                if entity.hasPrefix("#x") || entity.hasPrefix("#X") {
                    replacement = UInt32(entity.dropFirst(2), radix: 16).flatMap(Unicode.Scalar.init).map { String(Character($0)) }
                } else if entity.hasPrefix("#") {
                    replacement = UInt32(entity.dropFirst()).flatMap(Unicode.Scalar.init).map { String(Character($0)) }
                } else {
                    replacement = named[entity]
                }
                if let replacement {
                    out += replacement
                    index = text.index(after: semi)
                    continue
                }
            }
            out.append(text[index])
            index = text.index(after: index)
        }
        return out
    }
}

/// Hiển thị HTML CMS bằng `Text`.
struct SUIHTMLText: View {
    let html: String?
    var style: SUITextStyle = .bodyDefaultRegular
    var color: Color = SUIColor.Content.neutral_strong.color
    var alignment: TextAlignment = .leading
    var numberOfLines: Int = 0

    var body: some View {
        if let html, !html.isEmpty {
            Text(SUIHTML.attributed(html, style: style, color: color))
                .lineSpacing(max(0, style.lineHeight.rawValue - style.size.rawValue * 1.2))
                .multilineTextAlignment(alignment)
                .lineLimit(numberOfLines > 0 ? numberOfLines : nil)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: alignment == .center ? .center : (alignment == .trailing ? .trailing : .leading))
        }
    }
}

struct SUIHTMLText_Previews: PreviewProvider {
    static var previews: some View {
        SUIHTMLText(html: "<p><b>Ưu đãi</b> <span style=\"color:#FF5040\">hôm nay</span><br/>Giảm &quot;50%&quot;</p>")
            .padding()
            .previewLayout(.sizeThatFits)
    }
}
