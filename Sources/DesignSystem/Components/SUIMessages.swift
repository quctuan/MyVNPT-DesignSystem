import SwiftUI

enum SUIAlertType {
    case neutral, positive, destructive, warning
    /// Có hành động đi kèm: chữ đậm và có chevron.
    case multiple

    var defaultIcon: String {
        switch self {
        case .neutral, .multiple: return "ic_exclamation_circle_filled"
        case .positive: return "ic_check_circle_filled"
        case .destructive: return "ic_xmark_circle_filled"
        case .warning: return "ic_exclamation_triangle_filled"
        }
    }

    var showsChevron: Bool { self == .multiple }
}

enum SUINudgeType { case guideline, infor }

/// Khối cảnh báo. Có `onTap` thì cả khối bấm được.
struct SUIAlertCard: View {
    let type: SUIAlertType
    let message: String
    /// `nil` dùng icon mặc định của `type`, chuỗi rỗng thì ẩn icon.
    var icon: String? = nil
    /// `nil` thì chỉ `.multiple` có chevron.
    var showsChevron: Bool? = nil
    var onTap: (() -> Void)? = nil

    var body: some View {
        if let onTap {
            Button(action: onTap) { card }
                .buttonStyle(.plain)
        } else {
            card
        }
    }

    private var card: some View {
        HStack(spacing: SUISpacing.x16.value) {
            SUIIcon(name: icon ?? type.defaultIcon, size: 32)
            Text(verbatim: message)
                .suiFont(type == .multiple ? .bold : .regular, size: .md, lineHeight: .md)
                .foregroundColor(SUIColor.Content.neutral_strong.color)
                .frame(maxWidth: .infinity, alignment: .leading)
            if showsChevron ?? type.showsChevron {
                SUIIcon(name: "ic_chevron_right_line", size: 24)
            }
        }
        .padding(SUISpacing.x16.value)
        // `V5AlertView.setupUI` phủ gradient gray50to100 lên nền neutral_light.
        .background(
            SUIGradientFill(gradient: .gray50to100)
                .clipShape(RoundedRectangle(cornerRadius: SUIRadius.x16.value, style: .continuous))
        )
        .overlay(
            RoundedRectangle(cornerRadius: SUIRadius.x16.value, style: .continuous)
                .stroke(SUIColor.Border.neutral_light.color, lineWidth: 1)
        )
    }
}

/// Thay cho `V5NudgeView`. Có `action` thì cả khối bấm được.
struct SUINudgeCard: View {
    var type: SUINudgeType = .guideline
    var image = ""
    var title = ""
    var subTitle = ""
    var buttonTitle = ""
    var buttonIcon = ""
    var action: (() -> Void)? = nil

    var body: some View {
        if let action {
            Button(action: action) { card }
                .buttonStyle(.plain)
        } else {
            card
        }
    }

    private var card: some View {
        HStack(alignment: .top, spacing: SUISpacing.x12.value) {
            SUIIcon(name: image, size: 32)
            // Theo `V5NudgeView.xib`: tiêu đề và mô tả cách 4, nhóm chữ và nút cách 12.
            VStack(alignment: .leading, spacing: SUISpacing.x12.value) {
                VStack(alignment: .leading, spacing: SUISpacing.x4.value) {
                    if !title.isEmpty {
                        Text(verbatim: title)
                            .suiFont(.bold, size: .md, lineHeight: .md)
                            .foregroundColor(SUIColor.Content.neutral_strong.color)
                    }
                    if !subTitle.isEmpty {
                        Text(verbatim: subTitle)
                            .suiFont(.regular, size: .sm, lineHeight: .sm)
                            .foregroundColor(SUIColor.Content.neutral_strong.color)
                    }
                }
                if !buttonTitle.isEmpty || !buttonIcon.isEmpty {
                    HStack(spacing: SUISpacing.x4.value) {
                        if !buttonTitle.isEmpty {
                            Text(verbatim: buttonTitle)
                                .suiFont(.bold, size: .sm, lineHeight: .sm)
                                .foregroundColor(SUIColor.Content.brand_default.color)
                        }
                        SUIIcon(name: buttonIcon, size: 16, tint: SUIColor.Content.brand_default.color)
                    }
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(SUISpacing.x16.value)
        .background(
            RoundedRectangle(cornerRadius: 20, style: .continuous)
                .fill(backgroundColor)
        )
        .suiGradientBorder(colors: borderColors, cornerRadius: 20)
    }

    private var backgroundColor: Color {
        switch type {
        case .guideline: return SUIColor.Background.warning_medium.color
        case .infor: return SUIColor.Background.brand_medium.color
        }
    }

    private var borderColors: [Color] {
        let hexes: [String]
        switch type {
        case .guideline: hexes = ["#FAEAD1", "#FCD992"]
        case .infor: hexes = ["#4788FF", "#EBF1FF", "#33ADFF"]
        }
        return hexes.map { Color(hex: $0) }
    }
}

/// Thay cho `V5InfomationMessage`.
struct SUIInfoMessage: View {
    let image: String
    let text: String
    var tintColor: Color? = nil
    var gradientColors: [Color]? = nil
    var background: Color = SUIColor.Background.brand_light.color
    var cornerRadius: CGFloat = 16

    var body: some View {
        HStack(alignment: .top, spacing: SUISpacing.x8.value) {
            icon
            Text(verbatim: text)
                .suiFont(.regular, size: .sm, lineHeight: .sm)
                .foregroundColor(SUIColor.Content.neutral_strong.color)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(SUISpacing.x12.value)
        .background(
            RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                .fill(background)
        )
    }

    @ViewBuilder
    private var icon: some View {
        if let gradientColors, !gradientColors.isEmpty {
            SUIIcon(name: image, size: 20).suiGradientTint(colors: gradientColors)
        } else {
            SUIIcon(name: image, size: 20, tint: tintColor)
        }
    }
}

/// Thay cho `V5SectionHeader`.
struct SUISectionTitle: View {
    let title: String
    var buttonTitle = ""
    var showsLine = false
    var verticalPadding: CGFloat = 8
    var action: (() -> Void)? = nil

    var body: some View {
        // Theo `V5SectionHeader`: lề dọc `padding` bao cả vạch kẻ; hàng và vạch cách 8; tiêu đề và nút cách tối thiểu 16.
        VStack(spacing: SUISpacing.x8.value) {
            HStack(spacing: SUISpacing.x16.value) {
                Text(verbatim: title)
                    .suiFont(.bold, size: .lg, lineHeight: .lg)
                    .foregroundColor(SUIColor.Content.neutral_strong.color)
                    .frame(maxWidth: .infinity, alignment: .leading)
                if !buttonTitle.isEmpty {
                    Button {
                        action?()
                    } label: {
                        Text(verbatim: buttonTitle)
                            .suiFont(.bold, size: .lg, lineHeight: .lg)
                            .foregroundColor(SUIColor.Content.neutral_strong.color)
                    }
                    .buttonStyle(.plain)
                }
            }
            if showsLine {
                Rectangle()
                    .fill(SUIColor.Border.neutral_light.color)
                    .frame(height: 1)
            }
        }
        .padding(.vertical, verticalPadding)
    }
}

/// Thay cho `V5IntroductionView`.
struct SUIIntroductionRow: View {
    var image = ""
    var title = ""
    var subTitle = ""

    var body: some View {
        HStack(alignment: .top, spacing: SUISpacing.x12.value) {
            SUIIcon(name: image, size: 24)
            VStack(alignment: .leading, spacing: SUISpacing.x4.value) {
                if !title.isEmpty {
                    Text(verbatim: title)
                        .suiFont(.bold, size: .md, lineHeight: .md)
                        .foregroundColor(SUIColor.Content.neutral_strong.color)
                }
                if !subTitle.isEmpty {
                    Text(verbatim: subTitle)
                        .suiFont(.regular, size: .md, lineHeight: .md)
                        .foregroundColor(SUIColor.Content.neutral_medium.color)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(.vertical, SUISpacing.x8.value)
        .accessibilityElement(children: .combine)
    }
}

struct SUIMessages_Previews: PreviewProvider {
    static var previews: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: SUISpacing.x12.value) {
                SUIAlertCard(type: .neutral, message: "Thông báo trung tính")
                SUIAlertCard(type: .positive, message: "Thành công")
                SUIAlertCard(type: .destructive, message: "Có lỗi xảy ra")
                SUIAlertCard(type: .warning, message: "Cảnh báo", showsChevron: true, onTap: {})
                SUIAlertCard(type: .multiple, message: "Nhiều nội dung, tiêu đề đậm và có mũi tên", onTap: {})
                SUINudgeCard(image: "ic_check_circle_filled", title: "Hướng dẫn", subTitle: "Mô tả ngắn", buttonTitle: "Xem ngay", buttonIcon: "ic_arrow_right_line")
                SUINudgeCard(type: .infor, image: "ic_check_circle_filled", title: "Thông tin", subTitle: "Mô tả ngắn")
                SUINudgeCard(type: .infor, title: "Không icon, không nút", subTitle: "Mô tả ngắn")
                SUIInfoMessage(image: "ic_check_circle_filled", text: "Tin nhắn thông tin")
                SUIInfoMessage(image: "ic_check_circle_filled", text: "Icon tô màu", tintColor: SUIColor.Content.brand_default.color)
                SUIInfoMessage(image: "ic_check_circle_filled", text: "Icon gradient", gradientColors: SUIGradient.brand01.colors)
                SUISectionTitle(title: "Tiêu đề mục", buttonTitle: "Xem tất cả", showsLine: true)
                SUISectionTitle(title: "Tiêu đề mục, không nút")
                SUIIntroductionRow(image: "ic_check_circle_filled", title: "Giới thiệu", subTitle: "Mô tả tính năng")
                SUIIntroductionRow(title: "Chỉ có tiêu đề")
            }
            .padding(SUISpacing.x16.value)
        }
    }
}
