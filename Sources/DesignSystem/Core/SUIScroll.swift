import SwiftUI

/// `ScrollView` có báo vị trí cuộn, vì iOS 15 chưa có API hệ thống cho việc này.
/// `offsetY` tương đương `contentOffset.y`: kéo quá đỉnh thì âm.
struct SUIScrollView<Content: View>: View {
    @Binding private var offsetY: CGFloat
    private let showsIndicators: Bool
    private let content: Content
    private let coordinateSpace = "SUIScrollView"

    init(offsetY: Binding<CGFloat>, showsIndicators: Bool = false, @ViewBuilder content: () -> Content) {
        _offsetY = offsetY
        self.showsIndicators = showsIndicators
        self.content = content()
    }

    var body: some View {
        ScrollView(showsIndicators: showsIndicators) {
            content.background(
                GeometryReader { proxy in
                    Color.clear.preference(
                        key: SUIScrollOffsetKey.self,
                        value: -proxy.frame(in: .named(coordinateSpace)).minY
                    )
                }
            )
        }
        .coordinateSpace(name: coordinateSpace)
        .onPreferenceChange(SUIScrollOffsetKey.self) { offsetY = $0 }
    }
}

private struct SUIScrollOffsetKey: PreferenceKey {
    static let defaultValue: CGFloat = 0

    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) {
        value = nextValue()
    }
}

extension View {
    /// Kéo quá đỉnh thì đứng yên, cuộn xuống thì trôi chậm hơn nội dung.
    func suiStretchyHeader(offsetY: CGFloat, height: CGFloat, parallaxRatio: CGFloat = 0.5) -> some View {
        offset(y: height > 0 && offsetY > 0 ? min(offsetY, height) * parallaxRatio : 0)
    }

    /// Kéo quá đỉnh thì giãn lên trên, giữ nguyên mép dưới.
    func suiPinnedHeaderBackground(offsetY: CGFloat, height: CGFloat) -> some View {
        let scale = height > 0 && offsetY < 0 ? (height - offsetY) / height : 1
        return self
            .scaleEffect(x: 1, y: scale, anchor: .bottom)
            .suiStretchyHeader(offsetY: offsetY, height: height)
    }
}
