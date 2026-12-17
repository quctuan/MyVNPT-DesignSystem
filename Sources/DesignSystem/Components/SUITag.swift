import SwiftUI

/// Thay cho `V5TagView`: nhãn cao 20, ba góc bo 12 và góc dưới trái bo 4; chữ dài hơn khung thì chạy qua lại.
/// `type`: "red", "yellow", còn lại là xanh (success).
struct SUITag: View {
    let text: String
    var type = ""

    private static let height: CGFloat = 20
    private static let padding: CGFloat = 6

    private struct Corners: Shape {
        let topLeft: CGFloat, topRight: CGFloat, bottomRight: CGFloat, bottomLeft: CGFloat

        func path(in rect: CGRect) -> Path {
            var p = Path()
            p.move(to: CGPoint(x: rect.minX + topLeft, y: rect.minY))
            p.addLine(to: CGPoint(x: rect.maxX - topRight, y: rect.minY))
            p.addArc(center: CGPoint(x: rect.maxX - topRight, y: rect.minY + topRight), radius: topRight,
                     startAngle: .degrees(-90), endAngle: .degrees(0), clockwise: false)
            p.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY - bottomRight))
            p.addArc(center: CGPoint(x: rect.maxX - bottomRight, y: rect.maxY - bottomRight), radius: bottomRight,
                     startAngle: .degrees(0), endAngle: .degrees(90), clockwise: false)
            p.addLine(to: CGPoint(x: rect.minX + bottomLeft, y: rect.maxY))
            p.addArc(center: CGPoint(x: rect.minX + bottomLeft, y: rect.maxY - bottomLeft), radius: bottomLeft,
                     startAngle: .degrees(90), endAngle: .degrees(180), clockwise: false)
            p.addLine(to: CGPoint(x: rect.minX, y: rect.minY + topLeft))
            p.addArc(center: CGPoint(x: rect.minX + topLeft, y: rect.minY + topLeft), radius: topLeft,
                     startAngle: .degrees(180), endAngle: .degrees(270), clockwise: false)
            p.closeSubpath()
            return p
        }
    }

    private var colors: (fill: Color, border: Color) {
        switch type.lowercased() {
        case "red": return (SUIColor.Background.danger_strong.color, SUIColor.Border.danger_light.color)
        case "yellow": return (SUIColor.Background.warning_strong.color, SUIColor.Border.warning_light.color)
        default: return (SUIColor.Background.success_strong.color, SUIColor.Border.success_light.color)
        }
    }

    var body: some View {
        if !text.isEmpty {
            let shape = Corners(topLeft: 12, topRight: 12, bottomRight: 12, bottomLeft: 4)
            SUIMarquee(text: text, weight: .bold, size: .xs, color: SUIColor.Content.neutral_white.color, alignment: SwiftUI.Alignment.center)
                .padding(.horizontal, Self.padding)
                .frame(height: Self.height)
                .background(shape.fill(colors.fill))
                .overlay(shape.stroke(colors.border, lineWidth: 1))
        }
    }
}

struct SUITag_Previews: PreviewProvider {
    static var previews: some View {
        HStack {
            SUITag(text: "Mới")
            SUITag(text: "Hot", type: "red")
            SUITag(text: "Sắp hết", type: "yellow")
        }
        .padding()
        .previewLayout(.sizeThatFits)
    }
}
