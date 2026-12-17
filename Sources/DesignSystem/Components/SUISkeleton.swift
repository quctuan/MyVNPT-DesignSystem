import SwiftUI

/// Thay cho `V5SkeletonLayerView` / `v5Skeleton`: shimmer hoặc pulse theo `SUISkeletonConfig`, thuần SwiftUI.
/// Cấu hình skeleton. `shimmer`: dải sáng chạy ngang; `pulse`: cả khối sáng/mờ tại chỗ.
struct SUISkeletonConfig {
    enum Style { case shimmer, pulse }

    var colors: [Color]
    var background: Color
    var locations: [CGFloat] = [0, 0.5, 1]
    var cornerRadius: CGFloat = 8
    var animationDuration: TimeInterval = 1.2
    var style: Style = .shimmer

    static var `default`: SUISkeletonConfig {
        SUISkeletonConfig(
            colors: [Color(hex: "#DEDEDE80"), Color(hex: "#A2A2A2"), Color(hex: "#DEDEDE80")],
            background: Color(hex: "#E6E6E6"),
            animationDuration: 2
        )
    }

    /// Khối lớn (banner): nền nhạt sáng/mờ nhẹ, không có vệt chạy ngang.
    static var pulse: SUISkeletonConfig { makePulse(SUIColor.Background.neutral_medium.color) }

    /// Như `pulse` nhưng nền gần trắng, cho skeleton phủ cả một thẻ trắng.
    static var softPulse: SUISkeletonConfig { makePulse(SUIColor.Background.neutral_light.color) }

    private static func makePulse(_ color: Color) -> SUISkeletonConfig {
        SUISkeletonConfig(colors: [color, color], background: color, locations: [0, 1], animationDuration: 1.8, style: .pulse)
    }
}

private struct SUISkeletonFill: View {
    let config: SUISkeletonConfig
    let cornerRadius: CGFloat?

    var body: some View {
        let radius = cornerRadius ?? config.cornerRadius
        let base = config.background
        TimelineView(.animation) { context in
            let phase = context.date.timeIntervalSinceReferenceDate
                .truncatingRemainder(dividingBy: config.animationDuration) / config.animationDuration
            switch config.style {
            case .pulse:
                // Sáng/mờ tại chỗ, một chu kỳ = `animationDuration`.
                base.opacity(0.65 + 0.35 * (0.5 + 0.5 * cos(phase * 2 * .pi)))
            case .shimmer:
                GeometryReader { proxy in
                    let stops = zip(config.colors, config.locations).map { Gradient.Stop(color: $0.0, location: $0.1) }
                    // Dải gradient trượt từ ngoài trái sang ngoài phải, rộng gấp 3 khung như start -1 → end 2.
                    let width = proxy.size.width * 3
                    LinearGradient(stops: stops, startPoint: .leading, endPoint: .trailing)
                        .frame(width: width)
                        .offset(x: -proxy.size.width + CGFloat(phase) * proxy.size.width * 2)
                        .frame(width: proxy.size.width, height: proxy.size.height, alignment: .leading)
                        .background(base)
                        .clipped()
                }
            }
        }
        .clipShape(RoundedRectangle(cornerRadius: radius))
    }
}

/// Trạng thái một khối nội dung.
enum SUISectionState { case loading, hidden, visible }

extension View {
    /// Nội dung vẫn được layout nên skeleton đúng kích thước; khi loading thì không bấm được.
    func suiSkeleton(isLoading: Bool, config: SUISkeletonConfig = .default, cornerRadius: CGFloat? = nil) -> some View {
        opacity(isLoading ? 0 : 1)
            .overlay { if isLoading { SUISkeletonFill(config: config, cornerRadius: cornerRadius) } }
            .allowsHitTesting(!isLoading)
            .accessibilityHidden(isLoading)
    }

    /// `.loading` hiện skeleton, `.hidden` bỏ khỏi layout, `.visible` hiện nội dung.
    @ViewBuilder
    func suiSection(_ state: SUISectionState, config: SUISkeletonConfig = .default, cornerRadius: CGFloat? = nil) -> some View {
        if state != .hidden {
            suiSkeleton(isLoading: state == .loading, config: config, cornerRadius: cornerRadius)
        }
    }
}

struct SUISkeleton_Previews: PreviewProvider {
    static var previews: some View {
        VStack(spacing: 12) {
            Text(verbatim: "Shimmer").frame(height: 48).frame(maxWidth: .infinity).suiSkeleton(isLoading: true)
            Text(verbatim: "Pulse").frame(height: 48).frame(maxWidth: .infinity).suiSkeleton(isLoading: true, config: .pulse)
        }
        .padding()
        .previewLayout(.sizeThatFits)
    }
}
