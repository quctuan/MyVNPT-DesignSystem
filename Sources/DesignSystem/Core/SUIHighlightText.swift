import SwiftUI

/// Một đoạn chữ cần nhấn mạnh trong `SUIHighlightText`; có `action` thì bấm được.
struct SUITextHighlight {
    let text: String
    var color: Color = SUIColor.Content.brand_default.color
    var weight: SUIFontWeight?
    var underline = false
    var action: (() -> Void)?
}

/// Chữ có đoạn nhấn mạnh hoặc bấm được. Trên iOS 15 mọi link trong một `Text` dùng chung màu `tint`.
struct SUIHighlightText: View {
    private let text: String
    private let style: SUITextStyle
    private let color: Color
    private let highlights: [SUITextHighlight]

    init(_ text: String, style: SUITextStyle = .bodyDefaultRegular, color: Color = SUIColor.Content.neutral_strong.color, highlights: [SUITextHighlight]) {
        self.text = text
        self.style = style
        self.color = color
        self.highlights = highlights
    }

    private static let scheme = "suihighlight"

    var body: some View {
        Text(attributed)
            .lineSpacing(max(0, style.lineHeight.rawValue - style.size.rawValue * 1.2))
            .tint(highlights.first { $0.action != nil }?.color)
            .environment(\.openURL, OpenURLAction { url in
                guard url.scheme == Self.scheme, let host = url.host, let index = Int(host),
                      let action = highlights[suiSafe: index]?.action else { return .systemAction }
                action()
                return .handled
            })
    }

    private var attributed: AttributedString {
        var result = AttributedString(text)
        result.font = .sui(style.weight, size: style.size)
        result.foregroundColor = color
        for (index, highlight) in highlights.enumerated() where !highlight.text.isEmpty {
            var start = result.startIndex
            while start < result.endIndex, let range = result[start...].range(of: highlight.text) {
                result[range].foregroundColor = highlight.color
                if let weight = highlight.weight { result[range].font = .sui(weight, size: style.size) }
                if highlight.underline { result[range].underlineStyle = .single }
                if highlight.action != nil { result[range].link = URL(string: "\(Self.scheme)://\(index)") }
                start = range.upperBound
            }
        }
        return result
    }
}
