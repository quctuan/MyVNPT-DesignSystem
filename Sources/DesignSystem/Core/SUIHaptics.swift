import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

/// Rung phản hồi. SwiftUI chỉ có `sensoryFeedback` từ iOS 17 nên đây là chỗ DUY NHẤT của SwiftUIPort chạm UIKit,
/// và chỉ gọi hệ thống (không phải code UIKit của app). Bỏ UIKit hẳn thì thay thân hàm bằng `.sensoryFeedback`.
enum SUIHaptics {
    static func light() {
        #if canImport(UIKit)
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
        #endif
    }
}
