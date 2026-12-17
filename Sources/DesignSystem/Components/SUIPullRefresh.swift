import SwiftUI

extension View {
    /// Kéo để làm mới theo kiểu hệ thống (iOS 15). Kiểu có ảnh riêng xem `SUIPullRefreshScrollView`.
    func suiPullRefresh(_ action: @escaping () async -> Void) -> some View {
        refreshable(action: action)
    }
}
