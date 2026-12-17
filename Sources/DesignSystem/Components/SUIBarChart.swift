import SwiftUI

struct SUIBarChartItem {
    let label: String
    let value: Double
}

/// Cấu hình biểu đồ cột.
struct SUIBarChartConfig {
    var barWidth: CGFloat = 12
    var barMinHeightRatio: CGFloat = 0.08
    var barMaxCornerRadius: CGFloat = 12
    var barMinColor = SUIColor.Background.neutral_light.color
    var barGradient = SUIGradient.brand01
    var labelWeight = SUIFontWeight.regular
    var labelSize = SUIFontSize.xxs
    var labelColor = SUIColor.Content.neutral_light.color
    var labelSelectedColor = SUIColor.Content.neutral_strong.color
    var labelAreaHeight: CGFloat = 13
    var labelBarSpacing: CGFloat = 4
    var pillBackgroundColor = Color(hex: "#E5E5EA")
    var pillCornerRadius: CGFloat = 4
}

/// Biểu đồ cột. `onSelect` để chạm chọn cột; để `nil` thì không phản hồi.
struct SUIBarChart: View {
    let items: [SUIBarChartItem]
    var selectedIndex: Int?
    var config = SUIBarChartConfig()
    var height: CGFloat = 120
    var onSelect: ((Int) -> Void)?

    var body: some View {
        let c = config
        let maxValue = items.map(\.value).max() ?? 1
        let safeMax = maxValue == 0 ? 1 : maxValue

        HStack(spacing: 0) {
            ForEach(Array(items.enumerated()), id: \.offset) { index, item in
                let ratio = max(c.barMinHeightRatio, CGFloat(item.value / safeMax))
                VStack(spacing: c.labelBarSpacing) {
                    GeometryReader { proxy in
                        bar(ratio: ratio)
                            .frame(width: c.barWidth, height: proxy.size.height * ratio)
                            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
                    }
                    label(item.label, index: index)
                }
                .contentShape(Rectangle())
                .onTapGesture { onSelect?(index) }
            }
        }
        .frame(height: height)
    }

    @ViewBuilder
    private func bar(ratio: CGFloat) -> some View {
        let c = config
        if ratio <= c.barMinHeightRatio {
            Capsule().fill(c.barMinColor)
        } else {
            SUIGradientFill(gradient: c.barGradient)
                .clipShape(RoundedRectangle(cornerRadius: min(c.barWidth / 2, c.barMaxCornerRadius)))
        }
    }

    private func label(_ text: String, index: Int) -> some View {
        let c = config
        let isSelected = selectedIndex == index
        let color = isSelected || (selectedIndex.map { $0 < index } ?? false) ? c.labelSelectedColor : c.labelColor
        return Text(verbatim: text)
            .font(.sui(c.labelWeight, size: c.labelSize))
            .foregroundColor(color)
            .frame(maxWidth: .infinity)
            .frame(height: c.labelAreaHeight)
            .background(
                RoundedRectangle(cornerRadius: c.pillCornerRadius)
                    .fill(c.pillBackgroundColor)
                    .opacity(isSelected ? 1 : 0)
            )
    }
}

struct SUIBarChart_Previews: PreviewProvider {
    static var previews: some View {
        SUIBarChart(
            items: [("T2", 3), ("T3", 8), ("T4", 5), ("T5", 0), ("T6", 10)].map { SUIBarChartItem(label: $0.0, value: $0.1) },
            selectedIndex: 2
        )
        .padding()
        .previewLayout(.sizeThatFits)
    }
}
