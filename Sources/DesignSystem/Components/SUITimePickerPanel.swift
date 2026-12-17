import SwiftUI

enum SUITimePickerVariant { case floating, bottom }
enum SUITimePickerMode { case time, date, datetime }
enum SUITimePickerDisplayStyle { case wheels, inline, compact, auto }
enum SUITimePickerRangeField { case start, end }

struct SUITimePickerState {
    struct RangeValue: Equatable {
        var start = Date()
        var end = Date().addingTimeInterval(3600)
    }

    var variant = SUITimePickerVariant.bottom
    var mode = SUITimePickerMode.date
    var displayStyle = SUITimePickerDisplayStyle.wheels
    var isRange = false
    var title = "Chọn ngày".suiLocalized
    var confirmText = "apply".suiLocalized
    var minDate: Date?
    var maxDate: Date?
    var value = Date()
    var rangeValue = RangeValue()
    var activeRangeField = SUITimePickerRangeField.start
}

/// Kết quả xác nhận: đúng một trong `value` / `rangeValue` có giá trị, tuỳ `isRange`.
struct SUITimePickerPayload {
    var value: Date?
    var rangeValue: SUITimePickerState.RangeValue?
    var field: SUITimePickerRangeField?
}

/// Bảng chọn ngày giờ. Thay đổi trả qua closure; nơi gắn tự giữ state.
struct SUITimePickerPanel: View {
    @Binding var state: SUITimePickerState
    var onConfirm: (SUITimePickerPayload) -> Void = { _ in }
    var onClose: () -> Void = {}

    var body: some View {
        VStack(alignment: .leading, spacing: SUISpacing.x24.value) {
            Text(verbatim: state.title)
                .suiTextStyle(.titleLgBold)
                .foregroundColor(SUIColor.Gray.s900)
                .lineLimit(1)
            if state.isRange { rangeSegment }
            DatePicker("", selection: dateBinding, in: dateRange, displayedComponents: components)
                .labelsHidden()
                .environment(\.locale, Locale(identifier: "vi_VN"))
                .modifier(PickerStyle(style: state.displayStyle))
                .frame(maxWidth: .infinity)
            SUIButton(title: state.confirmText, style: .defaultPrimary, size: .large) {
                onConfirm(payload)
            }
        }
        .padding(.horizontal, SUISpacing.x20.value)
        .padding(.top, SUISpacing.x64.value) // chừa chỗ nút đóng
        .padding(.bottom, SUISpacing.x20.value)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(chrome)
        .overlay(
            SUIButton(style: .glassDefault, size: .other(height: 40, horizontalPadding: 0),
                         iconLeft: "ic_xmark_line", action: onClose)
                .frame(width: 40, height: 40)
                .padding(SUISpacing.x16.value),
            alignment: .topLeading
        )
    }

    private var rangeSegment: some View {
        Picker("", selection: $state.activeRangeField) {
            Text(verbatim: "Từ".suiLocalized).tag(SUITimePickerRangeField.start)
            Text(verbatim: "Đến".suiLocalized).tag(SUITimePickerRangeField.end)
        }
        .pickerStyle(.segmented)
        .frame(height: 36)
    }

    @ViewBuilder
    private var chrome: some View {
        let radius = state.variant == .bottom ? SUISpacing.x32.value : SUISpacing.x24.value
        RoundedRectangle(cornerRadius: radius, style: .continuous).fill(Color.white)
    }

    private var components: DatePickerComponents {
        switch state.mode {
        case .time: return .hourAndMinute
        case .date: return .date
        case .datetime: return [.date, .hourAndMinute]
        }
    }

    /// Chế độ range: chỉnh ngày của ô đang chọn; ô "Đến" không được nhỏ hơn "Từ".
    private var dateBinding: Binding<Date> {
        Binding(
            get: {
                guard state.isRange else { return state.value }
                return state.activeRangeField == .start ? state.rangeValue.start : state.rangeValue.end
            },
            set: { newValue in
                guard state.isRange else { state.value = newValue; return }
                if state.activeRangeField == .start { state.rangeValue.start = newValue }
                else { state.rangeValue.end = newValue }
            }
        )
    }

    private var dateRange: ClosedRange<Date> {
        var lower = state.minDate ?? .distantPast
        if state.isRange, state.activeRangeField == .end { lower = max(lower, state.rangeValue.start) }
        let upper = state.maxDate ?? .distantFuture
        return lower <= upper ? lower...upper : upper...upper
    }

    private var payload: SUITimePickerPayload {
        state.isRange
            ? SUITimePickerPayload(value: nil, rangeValue: state.rangeValue, field: state.activeRangeField)
            : SUITimePickerPayload(value: state.value, rangeValue: nil, field: nil)
    }

    private struct PickerStyle: ViewModifier {
        let style: SUITimePickerDisplayStyle
        func body(content: Content) -> some View {
            switch style {
            case .wheels: content.datePickerStyle(.wheel)
            case .inline: content.datePickerStyle(.graphical)
            case .compact: content.datePickerStyle(.compact)
            case .auto: content.datePickerStyle(.automatic)
            }
        }
    }
}

struct SUITimePickerPanel_Previews: PreviewProvider {
    static var previews: some View {
        SUIPreviewState(SUITimePickerState()) { state in
            SUITimePickerPanel(state: state)
        }
        .previewLayout(.sizeThatFits)
    }
}
