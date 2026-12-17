import SwiftUI

/// Khoảng cách chuẩn V5 (pt).
enum SUISpacing: CGFloat {
    case x0 = 0, x2 = 2, x4 = 4, x6 = 6, x8 = 8, x10 = 10, x12 = 12, x14 = 14, x16 = 16, x18 = 18, x20 = 20
    case x24 = 24, x26 = 26, x28 = 28, x30 = 30, x32 = 32, x36 = 36, x40 = 40, x44 = 44, x48 = 48
    case x52 = 52, x56 = 56, x60 = 60, x64 = 64, x80 = 80, x96 = 96, x128 = 128, x160 = 160
    var value: CGFloat { rawValue }
}

/// Bo góc chuẩn V5 (pt).
enum SUIRadius: CGFloat {
    case none = 0, x2 = 2, x4 = 4, x6 = 6, x8 = 8, x10 = 10, x12 = 12, x16 = 16, x20 = 20, x24 = 24, x32 = 32, x999 = 999
    var value: CGFloat { rawValue }
}

/// Đổ bóng chuẩn V5. SwiftUI không có spread nên `.xl` và `.x2l` (spread âm) loang rộng hơn một chút.
enum SUIShadow: Equatable {
    case above, sm, md, lg, xl, x2l

    private static let base = Color(.sRGB, red: 0x0A / 255, green: 0x0D / 255, blue: 0x12 / 255, opacity: 1)

    var color: Color {
        switch self {
        case .above: return Self.base.opacity(0.059)
        case .sm: return Self.base.opacity(0.071)
        case .md: return Self.base.opacity(0.102)
        case .lg, .xl: return Self.base.opacity(0.078)
        case .x2l: return Self.base.opacity(0.180)
        }
    }

    var offset: CGSize {
        switch self {
        case .above: return CGSize(width: 0, height: -4)
        case .sm: return CGSize(width: 0, height: 1)
        case .md: return CGSize(width: 0, height: 2)
        case .lg: return CGSize(width: 0, height: 4)
        case .xl: return CGSize(width: 0, height: 20)
        case .x2l: return CGSize(width: 0, height: 24)
        }
    }

    var radius: CGFloat {
        switch self {
        case .above: return 12
        case .sm: return 1
        case .md: return 4
        case .lg: return 16
        case .xl: return 12
        case .x2l: return 24
        }
    }
}

extension View {
    func suiShadow(_ shadow: SUIShadow) -> some View {
        self.shadow(color: shadow.color, radius: shadow.radius, x: shadow.offset.width, y: shadow.offset.height)
    }
}

// MARK: - Chữ

/// Dòng chữ SF Pro Display của V5.
enum SUIFontWeight: String {
    case regular = "SFProDisplay-Regular"
    case medium = "SFProDisplay-Medium"
    case bold = "SFProDisplay-Bold"
}

enum SUIFontSize: CGFloat {
    case xl6 = 40, xl5 = 36, xl4 = 32, xl3 = 28, xl2 = 24, xl = 20, lg = 18, md = 16, sm = 14, xs = 12, xxs = 10
}

enum SUILineHeight: CGFloat {
    case xl6 = 52, xl5 = 44, xl4 = 40, xl3 = 36, xl2 = 32, xl = 30, lg = 26, md = 24, sm = 20, xs = 16, xxs = 12
}

enum SUITextStyle {
    case displayXlRegular, displayXlMedium, displayXlBold
    case displayLgRegular, displayLgMedium, displayLgBold
    case displayMdRegular, displayMdMedium, displayMdBold
    case displaySmRegular, displaySmMedium, displaySmBold
    case titleXlRegular, titleXlMedium, titleXlBold
    case titleLgRegular, titleLgMedium, titleLgBold
    case titleMdRegular, titleMdMedium, titleMdBold
    case bodyLgRegular, bodyLgMedium, bodyLgBold
    case bodyMdRegular, bodyMdMedium, bodyMdBold
    case bodyDefaultRegular, bodyDefaultMedium, bodyDefaultBold
    case captionDefaultRegular, captionDefaultMedium, captionDefaultBold
    case captionSmRegular, captionSmMedium, captionSmBold

    var weight: SUIFontWeight {
        switch self {
        case .displayXlRegular, .displayLgRegular, .displayMdRegular, .displaySmRegular, .titleXlRegular, .titleLgRegular,
             .titleMdRegular, .bodyLgRegular, .bodyMdRegular, .bodyDefaultRegular, .captionDefaultRegular, .captionSmRegular:
            return .regular
        case .displayXlMedium, .displayLgMedium, .displayMdMedium, .displaySmMedium, .titleXlMedium, .titleLgMedium,
             .titleMdMedium, .bodyLgMedium, .bodyMdMedium, .bodyDefaultMedium, .captionDefaultMedium, .captionSmMedium:
            return .medium
        default:
            return .bold
        }
    }

    var size: SUIFontSize {
        switch self {
        case .displayXlRegular, .displayXlMedium, .displayXlBold: return .xl6
        case .displayLgRegular, .displayLgMedium, .displayLgBold: return .xl5
        case .displayMdRegular, .displayMdMedium, .displayMdBold: return .xl4
        case .displaySmRegular, .displaySmMedium, .displaySmBold, .titleXlRegular, .titleXlMedium, .titleXlBold: return .xl3
        case .titleLgRegular, .titleLgMedium, .titleLgBold: return .xl2
        case .titleMdRegular, .titleMdMedium, .titleMdBold: return .xl
        case .bodyLgRegular, .bodyLgMedium, .bodyLgBold: return .lg
        case .bodyMdRegular, .bodyMdMedium, .bodyMdBold: return .md
        case .bodyDefaultRegular, .bodyDefaultMedium, .bodyDefaultBold: return .sm
        case .captionDefaultRegular, .captionDefaultMedium, .captionDefaultBold: return .xs
        case .captionSmRegular, .captionSmMedium, .captionSmBold: return .xxs
        }
    }

    var lineHeight: SUILineHeight {
        switch self {
        case .displayXlRegular, .displayXlMedium, .displayXlBold: return .xl6
        case .displayLgRegular, .displayLgMedium, .displayLgBold: return .xl5
        case .displayMdRegular, .displayMdMedium, .displayMdBold: return .xl4
        case .displaySmRegular, .displaySmMedium, .displaySmBold, .titleXlRegular, .titleXlMedium, .titleXlBold: return .xl3
        case .titleLgRegular, .titleLgMedium, .titleLgBold: return .xl2
        case .titleMdRegular, .titleMdMedium, .titleMdBold: return .xl
        case .bodyLgRegular, .bodyLgMedium, .bodyLgBold: return .lg
        case .bodyMdRegular, .bodyMdMedium, .bodyMdBold: return .md
        case .bodyDefaultRegular, .bodyDefaultMedium, .bodyDefaultBold: return .sm
        case .captionDefaultRegular, .captionDefaultMedium, .captionDefaultBold: return .xs
        case .captionSmRegular, .captionSmMedium, .captionSmBold: return .xxs
        }
    }
}

extension SwiftUI.Font {
    static func sui(_ weight: SUIFontWeight, size: SUIFontSize) -> SwiftUI.Font {
        .custom(weight.rawValue, size: size.rawValue)
    }
}

extension View {
    /// Phông + chiều cao dòng. Không có UIFont để đo nên coi chiều cao tự nhiên ≈ 1.2 × cỡ chữ.
    func suiFont(_ weight: SUIFontWeight, size: SUIFontSize, lineHeight: SUILineHeight? = nil) -> some View {
        let natural = size.rawValue * 1.2
        return font(.sui(weight, size: size))
            .lineSpacing(max(0, (lineHeight?.rawValue ?? natural) - natural))
    }

    func suiTextStyle(_ style: SUITextStyle) -> some View {
        suiFont(style.weight, size: style.size, lineHeight: style.lineHeight)
    }
}
