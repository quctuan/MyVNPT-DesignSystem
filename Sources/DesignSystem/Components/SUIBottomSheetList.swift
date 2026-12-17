import SwiftUI

enum SUIBottomSheetListItemType { case `default`, facebook }

struct SUIBottomSheetListItem {
    let title: String
    var subTitle = ""
    var icon = ""
    var type = SUIBottomSheetListItemType.default
}

/// Danh sách lựa chọn trong sheet. Model là `SUIBottomSheetListItem`.
struct SUIBottomSheetList: View {
    let title: String
    let items: [SUIBottomSheetListItem]
    var onClose: () -> Void = {}
    var onSelect: (SUIBottomSheetListItem) -> Void = { _ in }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            SUIButton(style: .glassDefault, size: .small, iconLeft: "ic_xmark_line", action: onClose)
                .accessibilityLabel(Text(verbatim: "Đóng".suiLocalized))
                .padding(.bottom, SUISpacing.x24.value)
            Text(verbatim: title)
                .suiFont(.bold, size: .xl, lineHeight: .xl)
                .foregroundColor(SUIColor.Content.neutral_strong.color)
                .lineLimit(2)
                .padding(.bottom, SUISpacing.x16.value)
            ForEach(items.indices, id: \.self) { index in
                Row(item: items[index]) { onSelect(items[index]) }
            }
        }
        .padding(.top, SUISpacing.x16.value)
        .padding(.bottom, SUISpacing.x12.value)
        .padding(.horizontal, SUISpacing.x20.value)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(SUIColor.Background.neutral_white.color)
    }

    private struct Row: View {
        let item: SUIBottomSheetListItem
        let action: () -> Void

        var body: some View {
            Button(action: action) {
                HStack(spacing: SUISpacing.x12.value) {
                    if !item.icon.isEmpty {
                        Image(item.icon)
                            .resizable()
                            .scaledToFit()
                            .padding(SUISpacing.x12.value)
                            .frame(width: 48, height: 48)
                            .background(SUIColor.Background.neutral_light.color)
                            .clipShape(Circle())
                            .overlay(Circle().stroke(SUIColor.Border.neutral_light.color, lineWidth: 1))
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        HStack(spacing: SUISpacing.x4.value) {
                            Text(verbatim: item.title)
                                .suiFont(.medium, size: .md, lineHeight: .md)
                                .foregroundColor(SUIColor.Content.neutral_strong.color)
                                .lineLimit(1)
                            if item.type == .facebook {
                                Image("ic_badge_check_filled")
                                    .renderingMode(.template)
                                    .foregroundColor(SUIColor.Content.brand_default.color)
                            }
                        }
                        if item.type == .default, !item.subTitle.isEmpty {
                            Text(verbatim: item.subTitle)
                                .suiFont(.regular, size: .sm, lineHeight: .sm)
                                .foregroundColor(SUIColor.Content.neutral_medium.color)
                                .lineLimit(1)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    Image("ic_chevron_right_line")
                        .renderingMode(.template)
                        .foregroundColor(SUIColor.Content.neutral_medium.color)
                }
                .frame(height: 72)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
        }
    }
}

struct SUIBottomSheetList_Previews: PreviewProvider {
    static var previews: some View {
        SUIBottomSheetList(title: "Chọn phương thức", items: [
            SUIBottomSheetListItem(title: "Thẻ", subTitle: "Visa, Master"),
            SUIBottomSheetListItem(title: "Facebook", type: .facebook)
        ])
        .previewLayout(.sizeThatFits)
    }
}
