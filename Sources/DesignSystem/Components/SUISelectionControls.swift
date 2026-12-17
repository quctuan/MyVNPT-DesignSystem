import SwiftUI

/// Vị trí icon của checkbox / radio, cùng ý nghĩa với `TypeCheckbox` / `TypeRadioOption`.
enum SUIControlSide {
    case left
    case right
}

/// Dòng chọn dùng chung cho checkbox và radio (checkbox và radio chung logic).
private struct SUISelectionRow: View {
    let title: String
    let side: SUIControlSide
    let isSelected: Bool
    let isDisabled: Bool
    let selectedImage: String
    let unselectedImage: String
    let disabledImage: String
    var iconWidth: CGFloat = 24
    var cornerRadius: CGFloat = 0
    var background: Color = .clear
    var border: Color? = nil
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: SUISpacing.x8.value) {
                if side == .left { icon }
                Text(verbatim: title)
                    .suiFont(.medium, size: .md, lineHeight: .md)
                    .foregroundColor(SUIColor.Content.neutral_strong.color)
                    .frame(maxWidth: .infinity, alignment: .leading)
                if side == .right { icon }
            }
            .padding(.vertical, SUISpacing.x4.value)
            .background(RoundedRectangle(cornerRadius: cornerRadius).fill(background))
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius)
                    .stroke(border ?? .clear, lineWidth: border == nil ? 0 : 1)
            )
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .disabled(isDisabled)
        .accessibilityAddTraits(isSelected ? .isSelected : [])
    }

    private var icon: some View {
        let name = isDisabled ? disabledImage : (isSelected ? selectedImage : unselectedImage)
        return Image(name)
            .resizable()
            .scaledToFit()
            .frame(width: iconWidth, height: iconWidth)
    }
}

/// Thay cho `V5CheckboxView`.
struct SUICheckbox: View {
    let title: String
    @Binding var isSelected: Bool
    var side: SUIControlSide = .right
    var isDisabled = false
    var cornerRadius: CGFloat = 0
    var background: Color = .clear
    var border: Color? = nil

    var body: some View {
        SUISelectionRow(
            title: title, side: side, isSelected: isSelected, isDisabled: isDisabled,
            selectedImage: "checkbox_active", unselectedImage: "checkbox_base", disabledImage: "checkbox_disable",
            cornerRadius: cornerRadius, background: background, border: border
        ) { isSelected.toggle() }
    }
}

/// Thay cho `V5RadioOptionView`. Ảnh disable có hai bản: đã chọn / chưa chọn.
struct SUIRadioOption: View {
    let title: String
    @Binding var isSelected: Bool
    var side: SUIControlSide = .right
    var isDisabled = false
    var cornerRadius: CGFloat = 0
    var background: Color = .clear
    var border: Color? = nil

    var body: some View {
        SUISelectionRow(
            title: title, side: side, isSelected: isSelected, isDisabled: isDisabled,
            selectedImage: "illus_radio_seleced", unselectedImage: "radio_option_base",
            disabledImage: isSelected ? "radio_option_disable" : "radio_option_disable_off",
            cornerRadius: cornerRadius, background: background, border: border
        ) { isSelected.toggle() }
    }
}

struct SUISelectionControls_Previews: PreviewProvider {
    static var previews: some View {
        SUIPreviewState(false) { selected in
            VStack(spacing: 12) {
                SUICheckbox(title: "Checkbox", isSelected: selected)
                SUIRadioOption(title: "Radio", isSelected: selected, side: .left)
                SUICheckbox(title: "Disabled", isSelected: .constant(true), isDisabled: true)
            }
            .padding(16)
        }
        .previewLayout(.sizeThatFits)
    }
}
