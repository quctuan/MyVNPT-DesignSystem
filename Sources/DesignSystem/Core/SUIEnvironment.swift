import SwiftUI

/// Điểm nối duy nhất giữa SwiftUIPort và app chủ. Mọi thứ phụ thuộc ngoài (ngôn ngữ, điều hướng) đi qua đây,
/// nên bỏ UIKit cũ chỉ cần gán lại các closure này.
enum SUIEnvironment {
    /// Dịch chuỗi theo key. Mặc định dùng `NSLocalizedString`; app chủ gán lại để dùng bộ ngôn ngữ riêng.
    static var localize: (String) -> String = { NSLocalizedString($0, comment: "") }
    /// `true` khi app đang chạy tiếng Anh (đổi hậu tố tiền tệ, chọn nhãn tiếng Anh của CMS).
    static var isEnglish: () -> Bool = { false }

    /// Số thuê bao đang dùng (dạng 84… hoặc 0…), dùng thay biến `@phone_number` trong nội dung CMS.
    static var msisdn: () -> String? = { nil }
    /// Gốc URL để ghép đường dẫn tương đối của ảnh CMS.
    static var baseURL: () -> String = { "" }

    static var currencySuffix: String { isEnglish() ? "VND" : "đ" }
}

extension String {
    var suiLocalized: String { SUIEnvironment.localize(self) }
}

enum SUIFormat {
    private static let currency: NumberFormatter = {
        let f = NumberFormatter()
        f.locale = Locale(identifier: "vi_VN")
        f.numberStyle = .decimal
        f.maximumFractionDigits = 0
        f.groupingSeparator = "."
        return f
    }()

    /// `1000000` → `1.000.000đ`.
    static func currencyText(_ value: Double?, suffix: String? = nil) -> String {
        guard let value else { return "" }
        let number = NSNumber(value: value)
        return "\(currency.string(from: number) ?? number.stringValue)\(suffix ?? SUIEnvironment.currencySuffix)"
    }

    static func currencyText(_ raw: String?, suffix: String? = nil) -> String? {
        guard let raw else { return nil }
        let value = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !value.isEmpty else { return nil }
        guard let number = Double(value) else { return value }
        return currencyText(number, suffix: suffix)
    }
}

/// Hành động điều hướng mà thành phần SwiftUI cần từ app chủ. Để `nil` thì không làm gì.
struct SUINavigator {
    var pop: () -> Void = {}
    var backToHome: () -> Void = {}
    var showSupport: () -> Void = {}
    var pushUIKit: (String) -> Void = { _ in }
    var presentUIKit: (String) -> Void = { _ in }
}

private struct SUINavigatorKey: EnvironmentKey {
    static let defaultValue = SUINavigator()
}

extension EnvironmentValues {
    var suiNavigator: SUINavigator {
        get { self[SUINavigatorKey.self] }
        set { self[SUINavigatorKey.self] = newValue }
    }
}

/// Giữ `@State` trong Preview (iOS 15 chưa có `@Previewable`).
struct SUIPreviewState<Value, Content: View>: View {
    @State private var value: Value
    private let content: (Binding<Value>) -> Content

    init(_ value: Value, @ViewBuilder content: @escaping (Binding<Value>) -> Content) {
        _value = State(initialValue: value)
        self.content = content
    }

    var body: some View { content($value) }
}

extension Collection {
    subscript(suiSafe index: Index) -> Element? { indices.contains(index) ? self[index] : nil }
}

extension String {
    var suiTrimmed: String { trimmingCharacters(in: .whitespacesAndNewlines) }
}
