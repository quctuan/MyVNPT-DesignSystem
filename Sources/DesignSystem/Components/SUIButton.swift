import SwiftUI

/// Kiểu nút V5.
enum SUIButtonStyle {
    case defaultPrimary, defaultSecondary, defaultTertiary, defaultText
    case dangerPrimary, dangerSecondary, successPrimary, successSecondary
    case glassDefault, glassHighContrast
}

enum SUIButtonSize {
    case large, medium, small
    case other(height: CGFloat, horizontalPadding: CGFloat)

    var height: CGFloat {
        switch self {
        case .large: return 48
        case .medium: return 40
        case .small: return 32
        case .other(let height, _): return height
        }
    }

    var horizontalPadding: CGFloat {
        switch self {
        case .large: return 24
        case .medium: return 20
        case .small: return 16
        case .other(_, let padding): return padding
        }
    }
}

/// Nút chuẩn V5 trên `Button` của hệ thống. Tắt nút bằng `.disabled(...)`, hẹp theo nội dung bằng `.fixedSize()`.
/// Nút chỉ có icon cần thêm `.accessibilityLabel(...)`.
struct SUIButton: View {
    @Environment(\.isEnabled) private var isEnabled

    private let title: String
    private let style: SUIButtonStyle
    private let size: SUIButtonSize
    private let iconLeft: String
    private let iconRight: String
    private let iconTint: Color?
    private let showsGlassShadow: Bool
    private let action: () -> Void

    /// - Parameters:
    ///   - iconLeft: tên asset hoặc URL.
    ///   - iconTint: `nil` giữ màu gốc của icon.
    init(
        title: String = "",
        style: SUIButtonStyle = .defaultPrimary,
        size: SUIButtonSize = .large,
        iconLeft: String = "",
        iconRight: String = "",
        iconTint: Color? = nil,
        showsGlassShadow: Bool = true,
        action: @escaping () -> Void
    ) {
        self.title = title
        self.style = style
        self.size = size
        self.iconLeft = iconLeft
        self.iconRight = iconRight
        self.iconTint = iconTint
        self.showsGlassShadow = showsGlassShadow
        self.action = action
    }

    var body: some View {
        Button(action: action) {
            HStack(spacing: SUISpacing.x4.value) {
                SUIIcon(name: iconLeft, size: iconSize, tint: resolvedIconTint)
                if !title.isEmpty {
                    Text(verbatim: title)
                        .suiFont(.bold, size: titleSize)
                        .lineLimit(1)
                }
                SUIIcon(name: iconRight, size: iconSize, tint: resolvedIconTint)
            }
            .padding(.horizontal, isIconOnly ? 0 : size.horizontalPadding)
            .frame(minWidth: isIconOnly ? size.height : nil, maxWidth: isIconOnly ? size.height : .infinity)
            .frame(height: size.height)
            .contentShape(Rectangle())
        }
        .buttonStyle(SUIButtonChromeStyle(style: style, height: size.height, showsGlassShadow: showsGlassShadow))
    }

    /// Như `V5Button`: nút bị tắt mà icon có tint thì tint chuyển sang màu disabled; không có tint thì giữ màu gốc.
    private var resolvedIconTint: Color? {
        guard let iconTint else { return nil }
        return isEnabled ? iconTint : SUIColor.Content.neutral_disabled.color
    }

    private var isIconOnly: Bool {
        title.isEmpty && !iconLeft.isEmpty && iconRight.isEmpty
    }

    private var titleSize: SUIFontSize {
        if case .large = size { return .md }
        return .sm
    }

    private var iconSize: CGFloat {
        switch size {
        case .large: return 24
        case .medium: return 20
        case .small: return 16
        case .other: return min(size.height, 24)
        }
    }
}

private struct SUIButtonChromeStyle: ButtonStyle {
    let style: SUIButtonStyle
    let height: CGFloat
    let showsGlassShadow: Bool

    func makeBody(configuration: Configuration) -> some View {
        Chrome(configuration: configuration, style: style, height: height, showsGlassShadow: showsGlassShadow)
    }

    private struct Chrome: View {
        @Environment(\.isEnabled) private var isEnabled

        let configuration: ButtonStyleConfiguration
        let style: SUIButtonStyle
        let height: CGFloat
        let showsGlassShadow: Bool

        var body: some View {
            configuration.label
                .foregroundColor(titleColor)
                .background(glass)
                .background(fill.clipShape(Capsule()))
                .overlay(border)
                .opacity(configuration.isPressed ? 0.7 : 1)
        }

        private var isGlass: Bool {
            switch style {
            case .glassDefault, .glassHighContrast: return true
            default: return false
            }
        }

        private var titleColor: Color {
            guard isEnabled else { return SUIColor.Content.neutral_disabled.color }
            switch style {
            case .defaultPrimary, .dangerPrimary, .successPrimary, .glassHighContrast:
                return SUIColor.Content.neutral_white.color
            case .defaultSecondary, .defaultText:
                return SUIColor.Content.brand_default.color
            case .defaultTertiary, .glassDefault:
                return SUIColor.Content.neutral_strong.color
            case .dangerSecondary:
                return SUIColor.Content.danger_default.color
            case .successSecondary:
                return SUIColor.Content.success_default.color
            }
        }

        @ViewBuilder
        private var fill: some View {
            if isEnabled {
                switch style {
                case .defaultPrimary: SUIColor.Background.brand_strong.color
                case .defaultSecondary: SUIColor.Background.brand_medium.color
                case .defaultTertiary: SUIGradientFill(gradient: .gray50toWhite)
                case .dangerPrimary: SUIColor.Background.danger_strong.color
                case .dangerSecondary: SUIColor.Background.danger_medium.color
                case .successPrimary: SUIColor.Background.success_strong.color
                case .successSecondary: SUIColor.Background.success_medium.color
                case .defaultText, .glassDefault, .glassHighContrast: Color.clear
                }
            } else {
                switch style {
                case .defaultTertiary: SUIColor.Background.neutral_white.color
                case .defaultText: Color.white
                default: SUIColor.Background.neutral_disabled.color
                }
            }
        }

        @ViewBuilder
        private var glass: some View {
            if isEnabled && isGlass {
                let isHighContrast: Bool = {
                    if case .glassHighContrast = style { return true }
                    return false
                }()
                SUIGlass(
                    cornerRadius: height / 2,
                    showsShadow: showsGlassShadow,
                    shadowStyle: .md,
                    overlayColor: isHighContrast ? Color.white.opacity(0.1) : nil,
                    usesClearGlass: isHighContrast
                )
            }
        }

        @ViewBuilder
        private var border: some View {
            if !borderHexes.isEmpty {
                let points = SUIGradientStyle.linear(135).unitPoints
                Capsule().strokeBorder(
                    LinearGradient(
                        colors: borderHexes.map { Color(hex: $0) },
                        startPoint: points.start,
                        endPoint: points.end
                    ),
                    lineWidth: 1
                )
            }
        }

        private var borderHexes: [String] {
            if case .defaultTertiary = style { return ["0xEDEDED", "0xDBDBDB"] }
            guard isEnabled else { return [] }
            switch style {
            case .defaultPrimary:
                return ["0x6ED7FF", "0x6ED7FF00", "0x6ED7FF"]
            case .defaultSecondary:
                return ["0xC6D9FF", "0xE7EFFF66", "0xC6D9FF"]
            case .dangerPrimary, .dangerSecondary, .successPrimary, .successSecondary:
                return ["0xFFFFFFCC", "0xFFFFFF00"]
            default:
                return []
            }
        }
    }
}

struct SUIButton_Previews: PreviewProvider {
    static var previews: some View {
        VStack(spacing: SUISpacing.x12.value) {
            SUIButton(title: "Primary", action: {})
            SUIButton(title: "Secondary", style: .defaultSecondary, action: {})
            SUIButton(title: "Glass", style: .glassDefault, action: {})
            SUIButton(title: "Disabled", action: {}).disabled(true)
        }
        .padding(SUISpacing.x16.value)
        .background(SUIGradientFill(gradient: .linearBG02))
        .previewLayout(.sizeThatFits)
    }
}
