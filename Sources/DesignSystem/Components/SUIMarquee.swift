import SwiftUI

private struct SUIMarqueeWidthKey: PreferenceKey {
    static var defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) { value = max(value, nextValue()) }
}

/// Thay cho `V5MarqueeLabel`: chữ vừa khung thì đứng yên, dài hơn thì chạy vòng (36pt/s, cách 48pt, dừng 1s ở đầu).
struct SUIMarquee: View {
    let text: String
    var weight: SUIFontWeight = .regular
    var size: SUIFontSize = .sm
    var color: Color = SUIColor.Content.neutral_strong.color
    var alignment: SwiftUI.Alignment = .leading

    private let speed: CGFloat = 36
    private let gap: CGFloat = 48
    private let pause: Double = 1

    @State private var start = Date()
    @State private var textWidth: CGFloat = 0

    private var label: some View {
        Text(verbatim: text)
            .font(.sui(weight, size: size))
            .foregroundColor(color)
            .lineLimit(1)
            .fixedSize()
            .background(GeometryReader { proxy in Color.clear.preference(key: SUIMarqueeWidthKey.self, value: proxy.size.width) })
    }

    var body: some View {
        GeometryReader { proxy in
            if textWidth > proxy.size.width {
                let cycle = textWidth + gap
                let period = pause + Double(cycle / speed)
                TimelineView(.animation) { context in
                    let local = context.date.timeIntervalSince(start).truncatingRemainder(dividingBy: period)
                    let x = local < pause ? 0 : -CGFloat(local - pause) * speed
                    HStack(spacing: gap) { label; label }
                        .offset(x: x)
                        .frame(width: proxy.size.width, alignment: .leading)
                }
            } else {
                label.frame(width: proxy.size.width, alignment: alignment)
            }
        }
        .frame(height: size.rawValue * 1.2)
        .onPreferenceChange(SUIMarqueeWidthKey.self) { textWidth = $0 }
        .clipped()
        .accessibilityLabel(text)
        .onAppear { start = Date() }
    }
}

struct SUIMarquee_Previews: PreviewProvider {
    static var previews: some View {
        VStack(alignment: .leading, spacing: 12) {
            SUIMarquee(text: "Ngắn")
            SUIMarquee(text: "Một dòng chữ rất dài sẽ chạy vòng khi không vừa khung hiển thị")
        }
        .frame(width: 200)
        .padding()
        .previewLayout(.sizeThatFits)
    }
}
