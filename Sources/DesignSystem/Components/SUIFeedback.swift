import SwiftUI

/// Trạng thái toast.
enum SUIToastState { case success, error }

/// Nội dung toast (phần hiển thị). Việc trượt vào/ra do nơi gắn quyết định.
struct SUIToastView: View {
    let message: String
    let state: SUIToastState

    var body: some View {
        HStack(spacing: SUISpacing.x8.value) {
            Image(iconName)
                .renderingMode(.template)
                .resizable()
                .frame(width: 24, height: 24)
                .foregroundColor(SUIColor.Background.neutral_white.color)
            Text(verbatim: message)
                .suiFont(.medium, size: .sm, lineHeight: .sm)
                .foregroundColor(SUIColor.Content.neutral_white.color)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(SUISpacing.x16.value)
        .background(
            LinearGradient(
                colors: colors,
                startPoint: points.start, endPoint: points.end
            )
            .clipShape(RoundedRectangle(cornerRadius: 16))
        )
        .accessibilityElement(children: .combine)
    }

    private var iconName: String {
        state == .success ? "ic_check_circle_filled" : "ic_xmark_circle_filled"
    }
    private var colors: [Color] {
        state == .success ? [SUIColor.Green.s500, SUIColor.Green.s300] : [SUIColor.Red.s500, SUIColor.Red.s300]
    }
    private var points: (start: UnitPoint, end: UnitPoint) {
        SUIGradientStyle.linear(state == .success ? 144 : 148).unitPoints
    }
}

/// Thay cho `V5SnackbarView`. `onDismiss` được gọi khi bấm nút hành động (nếu `dismissesOnAction`) hoặc hết giờ.
struct SUISnackbar: View {
    let title: String
    var iconName: String? = nil
    var actionTitle: String? = nil
    var duration: TimeInterval? = 4
    var dismissesOnAction = true
    var action: (() -> Void)? = nil
    var onDismiss: () -> Void = {}

    var body: some View {
        HStack(spacing: SUISpacing.x8.value) {
            if let iconName {
                Image(iconName)
                    .renderingMode(.template)
                    .resizable()
                    .scaledToFit()
                    .frame(width: 24, height: 24)
                    .foregroundColor(.white)
            }
            Text(verbatim: title)
                .suiFont(.regular, size: .xs)
                .foregroundColor(.white)
                .frame(maxWidth: .infinity, alignment: .leading)
            if let actionTitle = actionTitle?.trimmingCharacters(in: .whitespacesAndNewlines), !actionTitle.isEmpty {
                Button {
                    action?()
                    if dismissesOnAction { onDismiss() }
                } label: {
                    Text(verbatim: actionTitle)
                        .suiFont(.medium, size: .xs)
                        .foregroundColor(.white)
                }
                .buttonStyle(.plain)
                .fixedSize()
            }
        }
        .padding(SUISpacing.x12.value)
        .background(SUIColor.Background.neutral_contrast.color)
        .clipShape(RoundedRectangle(cornerRadius: 12))
        .accessibilityElement(children: .combine)
        .task {
            // UIKit kẹp thời gian hiển thị trong 4...10 giây.
            guard let duration else { return }
            try? await Task.sleep(nanoseconds: UInt64(min(max(duration, 4), 10) * 1_000_000_000))
            if !Task.isCancelled { onDismiss() }
        }
    }
}

struct SUIFeedback_Previews: PreviewProvider {
    static var previews: some View {
        VStack(spacing: 12) {
            SUIToastView(message: "Thành công", state: .success)
            SUIToastView(message: "Thất bại", state: .error)
            SUISnackbar(title: "Đã lưu", iconName: "ic_check_circle_filled", actionTitle: "Hoàn tác", duration: nil)
        }
        .padding(16)
        .previewLayout(.sizeThatFits)
    }
}
