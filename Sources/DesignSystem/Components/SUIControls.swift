import SwiftUI

/// Thay cho `SUICircularButtonView`.
struct SUICircularButton: View {
    let icon: String
    var title = ""
    var iconSize: CGFloat = 24
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            VStack(spacing: SUISpacing.x8.value) {
                SUIIcon(name: icon, size: iconSize)
                    .frame(width: 48, height: 48)
                    .background(SUIGradientFill(gradient: .gray50toWhite).clipShape(Circle()))
                    .overlay(Circle().stroke(SUIColor.Border.neutral_light.color, lineWidth: 1))
                if !title.isEmpty {
                    Text(verbatim: title)
                        .suiFont(.medium, size: .sm, lineHeight: .sm)
                        .foregroundColor(SUIColor.Content.neutral_strong.color)
                        .multilineTextAlignment(.center)
                }
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}

/// Thay cho `V5FilterView`.
struct SUIFilterChip: View {
    let title: String
    var isActive = false
    var iconLeft = ""
    var iconRight = ""
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: SUISpacing.x8.value) {
                SUIIcon(name: iconLeft, size: 24, tint: iconColor)
                if !title.isEmpty {
                    Text(verbatim: title)
                        .suiFont(isActive ? .medium : .regular, size: .sm)
                        .foregroundColor((isActive ? SUIColor.Content.brand_high_contrast.color : SUIColor.Content.neutral_strong.color))
                        .lineLimit(1)
                }
                SUIIcon(name: iconRight, size: 24, tint: iconColor)
            }
            // Theo `V5FilterView.xib`: cao 56, đệm ngang 20, icon 24.
            .padding(.horizontal, SUISpacing.x20.value)
            .frame(height: 56)
            .background(Capsule().fill((isActive ? SUIColor.Background.brand_strong.color : Color.white)))
            .suiGradientBorder(colors: borderColors, cornerRadius: 999)
            .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(isActive ? .isSelected : [])
    }

    private var iconColor: Color {
        isActive ? SUIColor.Content.brand_high_contrast.color : SUIColor.Content.neutral_medium.color
    }

    private var borderColors: [Color] {
        let hexes = isActive ? ["#4788FF", "#B8CDFF", "#3A5DFF"] : ["#EDEDED", "#DBDBDB"]
        return hexes.map { Color(hex: $0) }
    }
}

/// Thay cho `V5MoneyInputView`. `value` là số tiền đã bỏ định dạng.
struct SUIMoneyField: View {
    @FocusState private var isFocused: Bool
    // TextField không vẽ lại nếu binding giữ nguyên giá trị, nên cần state riêng cho chuỗi đã định dạng.
    @State private var display = ""

    @Binding private var value: Int
    private let placeholder: String
    private let header: String
    private let hint: String
    private let minAmount: Int

    init(
        value: Binding<Int>,
        placeholder: String = "enter_amount".suiLocalized,
        header: String = "",
        hint: String = "",
        minAmount: Int = 100_000
    ) {
        _value = value
        self.placeholder = placeholder
        self.header = header
        self.hint = hint
        self.minAmount = minAmount
    }

    var body: some View {
        VStack(alignment: .leading, spacing: SUISpacing.x4.value) {
            if !header.isEmpty {
                Text(verbatim: header)
                    .font(.system(size: 12))
                    .foregroundColor(Color(hex: "#344054"))
            }

            HStack(spacing: SUISpacing.x8.value) {
                TextField(placeholder, text: $display)
                    .focused($isFocused)
                    #if os(iOS)
                    .keyboardType(.numberPad)
                    #endif
                    .font(.system(size: 24, weight: .semibold))
                    .foregroundColor(Color(hex: "#1D2939"))
                    .onChange(of: display, perform: handleInput)
                Text(verbatim: SUIEnvironment.currencySuffix)
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundColor(Color(hex: "#344054"))
                if value > 0 {
                    Button {
                        value = 0
                        display = ""
                    } label: {
                        Image(systemName: "xmark.circle.fill")
                            .foregroundColor(Color(hex: "#667085"))
                    }
                    .buttonStyle(.plain)
                }
            }

            Rectangle()
                .fill(statusColor)
                .frame(height: 1)

            if !hint.isEmpty {
                Text(verbatim: hint)
                    .font(.system(size: 11))
                    .foregroundColor(hintColor)
            }
        }
        .onAppear { display = formatted(value) }
        .onChange(of: value) { newValue in
            if digits(of: display) != newValue {
                display = formatted(newValue)
            }
        }
    }

    private var hintColor: Color {
        value == 0 ? Color(hex: "#98A2B3") : statusColor
    }

    private var statusColor: Color {
        if value == 0 { return Color(hex: "#D0D5DD") }
        if isFocused { return Color(hex: "#2F80ED") }
        return value < minAmount ? Color(hex: "#F04438") : Color(hex: "#12B76A")
    }

    private func handleInput(_ input: String) {
        let number = digits(of: input)
        if value != number {
            value = number
        }
        let output = formatted(number)
        if display != output {
            display = output
        }
    }

    private func digits(of text: String) -> Int {
        Int(text.filter(\.isNumber)) ?? 0
    }

    private func formatted(_ number: Int) -> String {
        guard number > 0 else { return "" }
        let formatter = NumberFormatter()
        formatter.numberStyle = .decimal
        formatter.groupingSeparator = "."
        formatter.decimalSeparator = ","
        formatter.maximumFractionDigits = 0
        return formatter.string(from: NSNumber(value: number)) ?? "\(number)"
    }
}

extension View {
    /// Thay cho `V5StickyHeaderView`: header nền glass hiện ra khi cuộn quá `triggerOffset`.
    /// Lấy `offsetY` từ `SUIScrollView`. Chỉ cần ghim khi cuộn thì dùng `LazyVStack(pinnedViews:)`.
    func suiStickyHeader<Header: View>(
        offsetY: CGFloat,
        triggerOffset: CGFloat = 100,
        hysteresis: CGFloat = 8,
        cornerRadius: CGFloat = 24,
        @ViewBuilder header: () -> Header
    ) -> some View {
        modifier(
            SUIStickyHeaderModifier(
                offsetY: offsetY,
                triggerOffset: triggerOffset,
                hysteresis: hysteresis,
                cornerRadius: cornerRadius,
                header: header()
            )
        )
    }
}

private struct SUIStickyHeaderModifier<Header: View>: ViewModifier {
    @State private var isVisible = false

    let offsetY: CGFloat
    let triggerOffset: CGFloat
    let hysteresis: CGFloat
    let cornerRadius: CGFloat
    let header: Header

    func body(content: Content) -> some View {
        content
            .overlay(alignment: .top) {
                if isVisible {
                    header
                        .frame(maxWidth: .infinity)
                        .suiGlass(cornerRadius: cornerRadius)
                        .transition(.move(edge: .top).combined(with: .opacity))
                }
            }
            .onChange(of: offsetY) { newValue in
                let next = isVisible ? newValue > triggerOffset - hysteresis : newValue > triggerOffset + hysteresis
                if next != isVisible {
                    withAnimation(.easeInOut(duration: 0.25)) { isVisible = next }
                }
            }
    }
}

struct SUIControls_Previews: PreviewProvider {
    static var previews: some View {
        VStack(alignment: .leading, spacing: SUISpacing.x16.value) {
            HStack(spacing: SUISpacing.x16.value) {
                SUIIcon(name: "ic_plus_line", size: 24)
                SUIIcon(name: "ic_plus_line", size: 24, tint: SUIColor.Content.brand_default.color)
                SUICircularButton(icon: "ic_plus_line", title: "Thêm", action: {})
                SUICircularButton(icon: "ic_plus_line", action: {})
            }
            HStack(spacing: SUISpacing.x8.value) {
                SUIFilterChip(title: "Đang chọn", isActive: true, action: {})
                SUIFilterChip(title: "Bộ lọc", iconRight: "ic_chevron_right_line", action: {})
                SUIFilterChip(title: "Icon trái", isActive: true, iconLeft: "ic_plus_line", action: {})
            }
            // Trống, dưới mức tối thiểu (đỏ), đạt mức tối thiểu (xanh). Trạng thái focus chỉ xem được khi chạy.
            SUIPreviewState(0) { value in
                SUIMoneyField(value: value, placeholder: "Nhập số tiền", header: "Số tiền", hint: "Tối thiểu 100.000")
            }
            SUIPreviewState(50_000) { value in
                SUIMoneyField(value: value, placeholder: "Nhập số tiền", header: "Số tiền", hint: "Tối thiểu 100.000")
            }
            SUIPreviewState(200_000) { value in
                SUIMoneyField(value: value, placeholder: "Nhập số tiền", header: "Số tiền", hint: "Tối thiểu 100.000")
            }
        }
        .padding(SUISpacing.x16.value)
        .previewLayout(.sizeThatFits)
    }
}
