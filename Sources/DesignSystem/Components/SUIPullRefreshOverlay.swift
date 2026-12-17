import SwiftUI

/// Kéo xuống quá ngưỡng thì thả ra gọi `onRefresh`,
/// vòng quay `v5_home_pull_refresh` trượt xuống từ mép trên và quay trong lúc làm mới.
/// Ngưỡng và kích thước: 110 / 52 / 36.
struct SUIPullRefreshScrollView<Content: View>: View {
    var topSafeInset: CGFloat = 0
    let onRefresh: () async -> Void
    @ViewBuilder let content: () -> Content

    @State private var pull: CGFloat = 0
    @State private var isRefreshing = false
    @State private var angle: Double = 0
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private let trigger: CGFloat = 110
    private let areaHeight: CGFloat = 52
    private let diameter: CGFloat = 36

    var body: some View {
        ScrollView {
            VStack(spacing: 0) {
                GeometryReader { proxy in
                    Color.clear.preference(key: SUIPullOffsetKey.self, value: proxy.frame(in: .named("suiPull")).minY)
                }
                .frame(height: 0)
                content().padding(.top, isRefreshing ? areaHeight : 0)
            }
        }
        .coordinateSpace(name: "suiPull")
        .onPreferenceChange(SUIPullOffsetKey.self) { offset in
            let newPull = max(0, offset)
            // Thả tay (pull giảm sau khi vượt ngưỡng) thì bắt đầu làm mới.
            if !isRefreshing, pull >= trigger, newPull < pull {
                begin()
            }
            pull = newPull
        }
        .overlay(alignment: .top) { indicator }
    }

    private var indicator: some View {
        // Hiện khi đã kéo đủ sâu hoặc đang làm mới, trượt từ trên xuống.
        let reveal = max(areaHeight, topSafeInset + diameter / 2)
        let visible = isRefreshing || pull >= reveal
        return Image("v5_home_pull_refresh")
            .resizable().scaledToFit()
            .frame(width: diameter, height: diameter)
            .rotationEffect(.degrees(angle))
            .padding(.top, topSafeInset + 8)
            .offset(y: visible ? 0 : -(topSafeInset + diameter + 16))
            .opacity(visible ? 1 : 0)
            .animation(.easeInOut(duration: 0.25), value: visible)
            .allowsHitTesting(false)
    }

    private func begin() {
        isRefreshing = true
        if !reduceMotion {
            withAnimation(.linear(duration: 0.9).repeatForever(autoreverses: false)) { angle = 360 }
        }
        Task {
            await onRefresh()
            await MainActor.run {
                isRefreshing = false
                withAnimation(.none) { angle = 0 }
            }
        }
    }
}

private struct SUIPullOffsetKey: PreferenceKey {
    static var defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) { value = nextValue() }
}
