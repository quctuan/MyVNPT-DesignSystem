import SwiftUI

/// Kiểu gradient V5. `linear(độ)` quy đổi sang điểm đầu/cuối theo đơn vị (0...1) như bản gốc.
enum SUIGradientStyle: Equatable {
    case linear(CGFloat)
    case radial
    case angular

    var unitPoints: (start: UnitPoint, end: UnitPoint) {
        switch self {
        case .linear(let degree):
            let radians = (degree - 90) * .pi / 180
            let x = cos(radians), y = sin(radians)
            return (UnitPoint(x: 0.5 - x * 0.5, y: 0.5 - y * 0.5), UnitPoint(x: 0.5 + x * 0.5, y: 0.5 + y * 0.5))
        case .radial, .angular:
            return (.center, UnitPoint(x: 1, y: 1))
        }
    }
}

/// Bộ gradient V5 dùng trong SwiftUIPort.
enum SUIGradient {
    case brand01, borderAI, linearBG02, gray50toWhite, gray50to100
    /// Màu tuỳ ý, dùng cho gradient theo dữ liệu (vd. giải Vietlott).
    case custom(colors: [Color], style: SUIGradientStyle)

    var colors: [Color] {
        switch self {
        case .brand01: return [Color(hex: "#3079FF"), Color(hex: "#00A3F4")]
        case .borderAI: return [Color(hex: "#4788FF"), Color(hex: "#EBF1FF"), Color(hex: "#33ADFF")]
        case .linearBG02: return [Color(hex: "#E2F1FB"), Color(hex: "#F2F8FD"), Color(hex: "#EFF6FA")]
        case .gray50toWhite: return [Color(hex: "#FFFFFF"), Color(hex: "#F4F4F4")]
        case .gray50to100: return [Color(hex: "#F4F4F4"), Color(hex: "#EDEDED")]
        case .custom(let colors, _): return colors
        }
    }

    var style: SUIGradientStyle {
        switch self {
        case .brand01, .borderAI: return .linear(45)
        case .linearBG02, .gray50toWhite, .gray50to100: return .linear(180)
        case .custom(_, let style): return style
        }
    }
}

struct SUIGradientFill: View {
    let gradient: SUIGradient

    var body: some View {
        let points = gradient.style.unitPoints
        switch gradient.style {
        case .linear:
            LinearGradient(colors: gradient.colors, startPoint: points.start, endPoint: points.end)
        case .radial:
            EllipticalGradient(colors: gradient.colors)
        case .angular:
            AngularGradient(colors: gradient.colors, center: .center)
        }
    }
}

extension View {
    /// Viền gradient bo góc (thay cho `v5GradientBorder`).
    func suiGradientBorder(colors: [Color], cornerRadius: CGFloat, lineWidth: CGFloat = 1, style: SUIGradientStyle = .linear(135)) -> some View {
        let points = style.unitPoints
        return overlay(
            RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                .strokeBorder(LinearGradient(colors: colors, startPoint: points.start, endPoint: points.end), lineWidth: lineWidth)
                .allowsHitTesting(false)
        )
    }
}

extension View {
    /// Tô gradient dọc lên icon hoặc chữ.
    func suiGradientTint(colors: [Color]) -> some View {
        overlay(LinearGradient(colors: colors, startPoint: .top, endPoint: .bottom))
            .mask(self)
    }
}
