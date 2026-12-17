import SwiftUI

/// Biểu tượng của một bước: tên asset hoặc SF Symbol.
enum SUIStepIcon: Equatable {
    case asset(String)
    case system(String)

    var image: Image {
        switch self {
        case .asset(let name): return Image(name)
        case .system(let name): return Image(systemName: name)
        }
    }
}

enum SUIStepProgressStyle { case stepBar, tracking }
enum SUIStepProgressState: Equatable { case completed, current, upcoming }

struct SUIStepProgressItem {
    var title: String?
    var icon: SUIStepIcon?
    var completedIcon: SUIStepIcon?
    var currentIcon: SUIStepIcon?
    var upcomingIcon: SUIStepIcon?
    var accessibilityLabel: String?

    init(title: String? = nil, icon: SUIStepIcon? = nil, completedIcon: SUIStepIcon? = nil,
         currentIcon: SUIStepIcon? = nil, upcomingIcon: SUIStepIcon? = nil, accessibilityLabel: String? = nil) {
        self.title = title
        self.icon = icon
        self.completedIcon = completedIcon
        self.currentIcon = currentIcon
        self.upcomingIcon = upcomingIcon
        self.accessibilityLabel = accessibilityLabel
    }
}

struct SUIStepProgressAppearance {
    var backgroundColor: Color
    var borderColor: Color = .clear
    var borderWidth: CGFloat = 0
    var iconTintColor: Color
    var titleColor: Color
    var dotColor: Color
    var nodeSize: CGFloat?
}

struct SUIStepProgressConfig {
    var style: SUIStepProgressStyle
    var contentInsets: EdgeInsets
    var nodeSize: CGFloat
    var iconSize: CGFloat
    var dotSize: CGFloat
    var nodeSpacing: CGFloat?
    var lineHeight: CGFloat
    var completedLineColor: Color
    var upcomingLineColor: Color
    var showsTitles: Bool
    var titleWeight: SUIFontWeight
    var titleSize: SUIFontSize
    var titleTopSpacing: CGFloat
    var titleHeight: CGFloat
    var titleWidth: CGFloat
    var titleNumberOfLines: Int
    var titleAlignment: TextAlignment
    var completedAppearance: SUIStepProgressAppearance
    var currentAppearance: SUIStepProgressAppearance
    var upcomingAppearance: SUIStepProgressAppearance
    var defaultCompletedIcon: SUIStepIcon?
    var defaultCurrentIcon: SUIStepIcon?
    var defaultUpcomingIcon: SUIStepIcon?
    var allowsStepSelection: Bool
    var animationDuration: TimeInterval

    static func stepBar() -> SUIStepProgressConfig {
        let primary = SUIColor.Background.brand_strong.color
        let titleColor = SUIColor.Content.neutral_strong.color
        let upcoming = SUIColor.Background.neutral_disabled.color
        return SUIStepProgressConfig(
            style: .stepBar,
            contentInsets: EdgeInsets(top: 0, leading: 12, bottom: 0, trailing: 12),
            nodeSize: 26, iconSize: 12, dotSize: 8, nodeSpacing: 86, lineHeight: 3,
            completedLineColor: primary, upcomingLineColor: upcoming,
            showsTitles: true, titleWeight: .medium, titleSize: .xs,
            titleTopSpacing: 8, titleHeight: 32, titleWidth: 80, titleNumberOfLines: 2, titleAlignment: .center,
            completedAppearance: SUIStepProgressAppearance(backgroundColor: primary, borderColor: primary, iconTintColor: .white,
                                                           titleColor: titleColor, dotColor: primary, nodeSize: 24),
            currentAppearance: SUIStepProgressAppearance(backgroundColor: primary, borderColor: .white, borderWidth: 2, iconTintColor: .white,
                                                         titleColor: primary, dotColor: .white, nodeSize: 24),
            upcomingAppearance: SUIStepProgressAppearance(backgroundColor: .white, borderColor: upcoming, borderWidth: 1,
                                                          iconTintColor: SUIColor.Content.neutral_medium.color,
                                                          titleColor: titleColor, dotColor: upcoming, nodeSize: 24),
            defaultCompletedIcon: .system("checkmark"), defaultCurrentIcon: nil, defaultUpcomingIcon: nil,
            allowsStepSelection: false, animationDuration: 0.25
        )
    }

    static func tracking() -> SUIStepProgressConfig {
        let primary = SUIColor.Background.brand_strong.color
        let neutral = SUIColor.Background.neutral_disabled.color
        return SUIStepProgressConfig(
            style: .tracking,
            contentInsets: EdgeInsets(),
            nodeSize: 32, iconSize: 20, dotSize: 0, nodeSpacing: nil, lineHeight: 5,
            completedLineColor: primary, upcomingLineColor: neutral,
            showsTitles: false, titleWeight: .medium, titleSize: .xs,
            titleTopSpacing: 6, titleHeight: 0, titleWidth: 64, titleNumberOfLines: 1, titleAlignment: .center,
            completedAppearance: SUIStepProgressAppearance(backgroundColor: primary, iconTintColor: .white, titleColor: primary, dotColor: .white),
            currentAppearance: SUIStepProgressAppearance(backgroundColor: primary, iconTintColor: .white, titleColor: primary, dotColor: .white),
            upcomingAppearance: SUIStepProgressAppearance(backgroundColor: neutral, iconTintColor: primary, titleColor: neutral, dotColor: neutral),
            defaultCompletedIcon: nil, defaultCurrentIcon: nil, defaultUpcomingIcon: nil,
            allowsStepSelection: false, animationDuration: 0.25
        )
    }
}

/// Tiến trình theo bước; `currentIndex` bắt đầu từ 0 và kiểu `.tracking` không có tiêu đề.
struct SUIStepProgress: View {
    private let items: [SUIStepProgressItem]
    private let trackingCount: Int
    private let trackingIcons: [SUIStepIcon?]
    private let config: SUIStepProgressConfig
    private let currentIndex: Int
    private let onSelectStep: ((Int) -> Void)?

    init(
        items: [SUIStepProgressItem],
        currentIndex: Int,
        config: SUIStepProgressConfig = .stepBar(),
        onSelectStep: ((Int) -> Void)? = nil
    ) {
        self.items = items
        self.trackingCount = 0
        self.trackingIcons = []
        self.config = config
        self.currentIndex = currentIndex
        self.onSelectStep = onSelectStep
    }

    init(
        totalSteps: Int,
        currentIndex: Int,
        icons: [SUIStepIcon?] = [],
        config: SUIStepProgressConfig = .tracking()
    ) {
        var tracking = config
        tracking.style = .tracking
        tracking.showsTitles = false
        tracking.allowsStepSelection = false
        self.items = []
        self.trackingCount = max(0, totalSteps)
        self.trackingIcons = icons
        self.config = tracking
        self.currentIndex = currentIndex
        self.onSelectStep = nil
    }

    private enum TitleLayout {
        static let minimumWidth: CGFloat = 80
        static let maximumHeight: CGFloat = 32
        static let singleLineOffsetY: CGFloat = 8
    }

    private var isTracking: Bool { config.style == .tracking }
    private var count: Int { isTracking ? trackingCount : items.count }
    private var showsTitles: Bool { config.style == .stepBar && config.showsTitles }
    private var current: Int { count == 0 ? -1 : min(max(currentIndex, 0), count - 1) }

    private var maxNode: CGFloat {
        max(config.nodeSize,
            config.completedAppearance.nodeSize ?? config.nodeSize,
            config.currentAppearance.nodeSize ?? config.nodeSize,
            config.upcomingAppearance.nodeSize ?? config.nodeSize)
    }
    private var titleWidth: CGFloat { max(config.titleWidth, TitleLayout.minimumWidth) }
    private var titleHeight: CGFloat { showsTitles ? min(max(config.titleHeight, 0), TitleLayout.maximumHeight) : 0 }
    private var titleTop: CGFloat { max(config.titleTopSpacing, TitleLayout.singleLineOffsetY) }

    private var totalHeight: CGFloat {
        config.contentInsets.top + maxNode + (showsTitles ? titleTop + titleHeight : 0) + config.contentInsets.bottom
    }

    /// Tracking: vạch hoàn thành chạy qua node hiện tại và nửa khoảng tới node kế; node cuối thì đầy.
    private var progress: CGFloat {
        guard count > 1, current >= 0 else { return 0 }
        let last = CGFloat(count - 1)
        if !isTracking { return CGFloat(current) / last }
        return current == count - 1 ? 1 : (CGFloat(current) + 0.5) / last
    }

    private func state(_ index: Int) -> SUIStepProgressState {
        index < current ? .completed : (index == current ? .current : .upcoming)
    }

    private func appearance(_ state: SUIStepProgressState) -> SUIStepProgressAppearance {
        switch state {
        case .completed: return config.completedAppearance
        case .current: return config.currentAppearance
        case .upcoming: return config.upcomingAppearance
        }
    }

    private func icon(_ index: Int, _ state: SUIStepProgressState) -> SUIStepIcon? {
        if !isTracking, items.indices.contains(index) {
            let item = items[index]
            let own: SUIStepIcon?
            switch state {
            case .completed: own = item.completedIcon ?? item.icon
            case .current: own = item.currentIcon ?? item.icon
            case .upcoming: own = item.upcomingIcon ?? item.icon
            }
            if let own { return own }
        }
        if isTracking, trackingIcons.indices.contains(index), let tracked = trackingIcons[index] { return tracked }
        switch state {
        case .completed: return config.defaultCompletedIcon
        case .current: return config.defaultCurrentIcon
        case .upcoming: return config.defaultUpcomingIcon
        }
    }

    private func title(_ index: Int) -> String {
        !isTracking && items.indices.contains(index) ? (items[index].title ?? "") : ""
    }

    private func centers(width: CGFloat) -> [CGFloat] {
        guard count > 0 else { return [] }
        let inset = config.contentInsets
        let available = max(0, width - inset.leading - inset.trailing)
        if count == 1 { return [inset.leading + available / 2] }
        if let spacing = config.nodeSpacing {
            let content = CGFloat(count) * maxNode + CGFloat(count - 1) * spacing
            let start = inset.leading + max(0, (available - content) / 2) + maxNode / 2
            return (0..<count).map { start + CGFloat($0) * (maxNode + spacing) }
        }
        let first = inset.leading + maxNode / 2
        let last = width - inset.trailing - maxNode / 2
        let step = max(0, last - first) / CGFloat(count - 1)
        return (0..<count).map { first + CGFloat($0) * step }
    }

    private func isSingleLine(_ text: String) -> Bool {
        guard showsTitles, !text.isEmpty else { return false }
        if config.titleNumberOfLines == 1 { return true }
        // Không đo được chữ nếu không qua UIKit, nên ước lượng bề rộng ≈ 0.55 × cỡ chữ mỗi ký tự.
        return CGFloat(text.count) * config.titleSize.rawValue * 0.55 <= titleWidth
    }

    var body: some View {
        GeometryReader { proxy in
            let xs = centers(width: proxy.size.width)
            let lineY = config.contentInsets.top + maxNode / 2
            ZStack(alignment: .topLeading) {
                if xs.count > 1, let first = xs.first, let last = xs.last {
                    let line = Path { path in
                        path.move(to: CGPoint(x: first, y: lineY))
                        path.addLine(to: CGPoint(x: last, y: lineY))
                    }
                    let style = StrokeStyle(lineWidth: config.lineHeight, lineCap: .round)
                    line.stroke(config.upcomingLineColor, style: style)
                    line.trim(from: 0, to: progress)
                        .stroke(config.completedLineColor, style: style)
                }
                ForEach(Array(xs.enumerated()), id: \.offset) { index, x in
                    let st = state(index)
                    let look = appearance(st)
                    node(index: index, state: st, look: look)
                        .position(x: x, y: lineY)
                    if showsTitles {
                        let text = title(index)
                        Text(verbatim: text)
                            .font(.sui(config.titleWeight, size: config.titleSize))
                            .foregroundColor(look.titleColor)
                            .multilineTextAlignment(config.titleAlignment)
                            .lineLimit(config.titleNumberOfLines == 0 ? nil : config.titleNumberOfLines)
                            .frame(width: titleWidth, height: titleHeight, alignment: .top)
                            .position(
                                x: x,
                                y: config.contentInsets.top + maxNode + titleTop
                                    - (isSingleLine(text) ? TitleLayout.singleLineOffsetY : 0)
                                    + titleHeight / 2
                            )
                    }
                }
            }
            .animation(.easeInOut(duration: config.animationDuration), value: current)
        }
        .frame(height: totalHeight)
    }

    @ViewBuilder
    private func node(index: Int, state: SUIStepProgressState, look: SUIStepProgressAppearance) -> some View {
        let size = look.nodeSize ?? config.nodeSize
        let image = icon(index, state)
        let showsRing = config.style == .stepBar && state == .current
        let showsDot = config.style == .stepBar && image == nil && state != .completed && config.dotSize > 0
        let selectable = config.style == .stepBar && config.allowsStepSelection

        ZStack {
            if showsRing {
                Circle().fill(Color.white)
                    .overlay(Circle().stroke(SUIColor.Border.brand_default.color, lineWidth: 1))
                    .frame(width: size + 6, height: size + 6)
            }
            Circle().fill(look.backgroundColor)
                .overlay(Circle().stroke(look.borderColor, lineWidth: look.borderWidth))
                .frame(width: size, height: size)
            if let image {
                image.image.renderingMode(.template).resizable().scaledToFit()
                    .foregroundColor(look.iconTintColor)
                    .frame(width: config.iconSize, height: config.iconSize)
            }
            if showsDot {
                Circle().fill(look.dotColor).frame(width: config.dotSize, height: config.dotSize)
            }
        }
        .frame(width: size, height: size)
        .contentShape(Circle())
        .onTapGesture { if selectable { onSelectStep?(index) } }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(!isTracking && items.indices.contains(index)
            ? (items[index].accessibilityLabel ?? items[index].title ?? "Step \(index + 1)")
            : "Step \(index + 1)")
        .accessibilityValue(state == .completed ? "completed_order".suiLocalized : (state == .current ? "Current" : "Upcoming"))
        .accessibilityAddTraits(selectable ? .isButton : .isStaticText)
    }
}

struct SUIStepProgress_Previews: PreviewProvider {
    static var previews: some View {
        VStack(spacing: 32) {
            SUIStepProgress(
                items: ["Bước 1", "Bước 2", "Bước 3"].map { SUIStepProgressItem(title: $0) },
                currentIndex: 1
            )
            SUIStepProgress(totalSteps: 4, currentIndex: 1)
                .padding(.horizontal, 16)
        }
        .padding()
        .previewLayout(.sizeThatFits)
    }
}
