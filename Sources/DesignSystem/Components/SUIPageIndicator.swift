import SwiftUI

/// Chấm hoặc thanh trượt báo trang.
struct SUIPageIndicator: View {
    enum IndicatorType: Equatable { case dot, slider }

    struct Config {
        var dotSize = CGSize(width: 6, height: 6)
        var sliderSize = CGSize(width: 40, height: 4)
        var dotCornerRadius: CGFloat = 3
        var activeColor = SUIColor.Background.brand_strong.color
        var inactiveColor = SUIColor.Background.neutral_disabled.color
        var backgroundColor = Color.clear
        var backgroundCornerRadius: CGFloat = 11
        var stackSpacing: CGFloat = 4
        var contentInsets = EdgeInsets(top: 8, leading: 8, bottom: 8, trailing: 8)
        var hidesForSinglePage = true
        var glassOverlayColor: Color?

        static let `default` = Config()

        func preferredSize(numberOfPages: Int, type: IndicatorType = .dot) -> CGSize {
            guard numberOfPages > 0 else { return .zero }
            let horizontal = contentInsets.leading + contentInsets.trailing
            let vertical = contentInsets.top + contentInsets.bottom
            switch type {
            case .dot:
                let width = horizontal + CGFloat(numberOfPages) * dotSize.width + CGFloat(max(0, numberOfPages - 1)) * stackSpacing
                return CGSize(width: ceil(width), height: ceil(vertical + dotSize.height))
            case .slider:
                return CGSize(width: ceil(horizontal + sliderSize.width), height: ceil(vertical + sliderSize.height))
            }
        }
    }

    let numberOfPages: Int
    let currentIndex: Int
    var type: IndicatorType = .dot
    var config = Config.default
    var showsGlassBackground = false

    private var selected: Int { min(max(currentIndex, 0), max(0, numberOfPages - 1)) }

    var body: some View {
        if !(config.hidesForSinglePage && numberOfPages <= 1), numberOfPages > 0 {
            let size = config.preferredSize(numberOfPages: numberOfPages, type: type)
            content
                .padding(config.contentInsets)
                .frame(width: size.width, height: size.height)
                .background(background)
                .clipShape(RoundedRectangle(cornerRadius: config.backgroundCornerRadius))
        }
    }

    @ViewBuilder
    private var background: some View {
        if showsGlassBackground {
            SUIGlass(cornerRadius: config.backgroundCornerRadius, showsShadow: false, overlayColor: config.glassOverlayColor)
        } else {
            config.backgroundColor
        }
    }

    @ViewBuilder
    private var content: some View {
        switch type {
        case .dot:
            HStack(spacing: config.stackSpacing) {
                ForEach(0..<numberOfPages, id: \.self) { index in
                    RoundedRectangle(cornerRadius: config.dotCornerRadius)
                        .fill(index == selected ? config.activeColor : config.inactiveColor)
                        .frame(width: config.dotSize.width, height: config.dotSize.height)
                }
            }
        case .slider:
            let track = config.sliderSize
            let thumbWidth = max(track.height, track.width / CGFloat(max(1, numberOfPages)))
            let travel = max(0, track.width - thumbWidth)
            let progress = numberOfPages > 1 ? CGFloat(selected) / CGFloat(numberOfPages - 1) : 0
            ZStack(alignment: .leading) {
                Capsule().fill(config.inactiveColor)
                Capsule().fill(config.activeColor)
                    .frame(width: thumbWidth)
                    .offset(x: progress * travel)
            }
            .frame(width: track.width, height: track.height)
        }
    }
}

struct SUIPageIndicator_Previews: PreviewProvider {
    static var previews: some View {
        VStack(spacing: 16) {
            SUIPageIndicator(numberOfPages: 4, currentIndex: 1)
            SUIPageIndicator(numberOfPages: 4, currentIndex: 2, type: .slider)
        }
        .padding()
        .previewLayout(.sizeThatFits)
    }
}
