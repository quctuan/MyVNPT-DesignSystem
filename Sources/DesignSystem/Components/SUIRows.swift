import SwiftUI

/// Dòng có ảnh, tiêu đề và mô tả, thay cho `V5NavigationOption`. Chuỗi rỗng thì phần đó tự ẩn.
struct SUINavigationOptionRow: View {
    let title: String
    var subTitle: String = ""
    var leftImage: String = ""
    var rightImage: String = ""

    var body: some View {
        HStack(spacing: SUISpacing.x12.value) {
            if !leftImage.isEmpty {
                icon(leftImage, size: 48)
            }

            VStack(alignment: .leading, spacing: SUISpacing.x4.value) {
                if !title.isEmpty {
                    Text(verbatim: title)
                        .suiFont(.bold, size: .md, lineHeight: .md)
                        .foregroundColor(SUIColor.Content.neutral_strong.color)
                }
                if !subTitle.isEmpty {
                    Text(verbatim: subTitle)
                        .suiFont(.regular, size: .sm, lineHeight: .sm)
                        .foregroundColor(SUIColor.Content.neutral_medium.color)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)

            if !rightImage.isEmpty {
                icon(rightImage, size: 20)
            }
        }
        .padding(.vertical, SUISpacing.x8.value)
        .accessibilityElement(children: .combine)
    }

    private func icon(_ name: String, size: CGFloat) -> some View {
        Image(name)
            .resizable()
            .aspectRatio(contentMode: .fit)
            .frame(width: size, height: size)
    }
}

/// Dòng nhãn và giá trị, thay cho `V5CellItemView`. `icon: ""` thì ẩn icon.
struct SUICellItemRow: View {
    let title: String
    let content: String
    var icon: String = "ic_copy_line"
    var iconTint: Color? = SUIColor.Content.brand_default.color
    var maxContentLines: Int? = nil
    var onTapIcon: (() -> Void)? = nil

    var body: some View {
        HStack(alignment: .top, spacing: SUISpacing.x24.value) {
            if !title.isEmpty {
                Text(verbatim: title)
                    .suiFont(.regular, size: .sm, lineHeight: .sm)
                    .foregroundColor(SUIColor.Content.neutral_medium.color)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }

            if !content.isEmpty || !icon.isEmpty {
                HStack(alignment: .top, spacing: SUISpacing.x4.value) {
                    if !content.isEmpty {
                        Text(verbatim: content)
                            .suiFont(.medium, size: .sm, lineHeight: .sm)
                            .foregroundColor(SUIColor.Content.neutral_strong.color)
                            .multilineTextAlignment(.trailing)
                            .lineLimit(maxContentLines)
                    }
                    iconView
                }
                .frame(maxWidth: .infinity, alignment: .trailing)
            }
        }
        .padding(.vertical, SUISpacing.x8.value)
    }

    @ViewBuilder
    private var iconView: some View {
        if !icon.isEmpty {
            if let onTapIcon {
                Button(action: onTapIcon) { iconImage }
                    .buttonStyle(.plain)
            } else {
                iconImage
            }
        }
    }

    private var iconImage: some View {
        Image(icon)
            .renderingMode(iconTint == nil ? .original : .template)
            .resizable()
            .scaledToFit()
            .foregroundColor(iconTint)
            .frame(width: 20, height: 20)
    }
}

enum SUIStatusChipStyle { case brand, success, warning, danger, cancel }

/// Chip trạng thái.
struct SUIStatusChip: View {
    let title: String
    var style: SUIStatusChipStyle = .brand

    var body: some View {
        Text(verbatim: title)
            .suiFont(.bold, size: .xs, lineHeight: .xs)
            .foregroundColor(titleColor)
            .padding(.horizontal, SUISpacing.x8.value)
            .padding(.vertical, SUISpacing.x2.value)
            .frame(minHeight: 20)
            .background(Capsule().fill(backgroundColor))
    }

    private var titleColor: Color {
        if case .cancel = style { return SUIColor.Content.neutral_light.color }
        return SUIColor.Content.neutral_white.color
    }

    private var backgroundColor: Color {
        switch style {
        case .cancel: return SUIColor.Background.neutral_strong.color
        case .brand: return SUIColor.Background.brand_strong.color
        case .danger: return SUIColor.Background.danger_strong.color
        case .warning: return SUIColor.Background.warning_strong.color
        case .success: return SUIColor.Background.success_strong.color
        }
    }
}

/// Chấm và nhãn trạng thái, thay cho `SUIStatusDotView`.
struct SUIStatusDot: View {
    let title: String
    var color: Color = SUIColor.Content.success_default.color

    var body: some View {
        // `SUIStatusDotView.xib`: chấm và nhãn cách 8.
        HStack(spacing: SUISpacing.x8.value) {
            Circle()
                .fill(color)
                .frame(width: 10, height: 10)
                .accessibilityHidden(true)
            Text(verbatim: title)
                .suiFont(.medium, size: .sm, lineHeight: .sm)
                .foregroundColor(color)
        }
        .frame(minHeight: 32)
    }
}

struct SUIRows_Previews: PreviewProvider {
    static var previews: some View {
        VStack(alignment: .leading, spacing: SUISpacing.x8.value) {
            SUINavigationOptionRow(title: "Tiêu đề", subTitle: "Mô tả ngắn của dòng", leftImage: "ic_check_circle_filled", rightImage: "ic_chevron_right_line")
            SUINavigationOptionRow(title: "Chỉ có tiêu đề")
            SUINavigationOptionRow(title: "Có mô tả, không icon", subTitle: "Mô tả ngắn của dòng")
            SUICellItemRow(title: "Mã giao dịch", content: "VNPT123456", onTapIcon: {})
            SUICellItemRow(title: "Không có icon", content: "Giá trị", icon: "")
            SUICellItemRow(title: "Nội dung dài", content: "Giá trị rất dài để xem căn phải và xuống nhiều dòng trong một dòng chi tiết", maxContentLines: 2, onTapIcon: {})
            HStack(spacing: SUISpacing.x8.value) {
                SUIStatusChip(title: "Brand")
                SUIStatusChip(title: "Success", style: .success)
                SUIStatusChip(title: "Warning", style: .warning)
                SUIStatusChip(title: "Danger", style: .danger)
                SUIStatusChip(title: "Cancel", style: .cancel)
            }
            SUIStatusDot(title: "Đang hoạt động")
            SUIStatusDot(title: "Ngưng hoạt động", color: SUIColor.Content.neutral_medium.color)
            SUIStatusDot(title: "Bị khoá", color: SUIColor.Content.danger_default.color)
        }
        .padding(SUISpacing.x16.value)
        .previewLayout(.sizeThatFits)
    }
}
