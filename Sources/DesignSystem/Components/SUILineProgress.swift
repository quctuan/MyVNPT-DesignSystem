import SwiftUI

/// Thay cho `V5LineProgressBar`: thanh tiến độ ngang. `progress` từ 0 đến 1; dùng `SUIProgressConfig`.
/// Có ảnh track/progress thì dùng ảnh, không thì track một màu và progress là gradient ngang theo ngưỡng màu của config.
struct SUILineProgress: View {
    let progress: CGFloat
    var config = SUIProgressConfig.standard

    var body: some View {
        let value = max(0, min(1, progress.isFinite ? progress : 0))
        let height = max(1, config.lineHeight)
        let radius = min(config.lineCornerRadius ?? height / 2, height / 2)
        let colors = config.colors(forPercentage: value * 100)
        let fill = colors.isEmpty ? [config.trackColor] : colors
        let shape = RoundedRectangle(cornerRadius: radius)

        GeometryReader { proxy in
            ZStack(alignment: .leading) {
                if let track = config.trackImage {
                    Image(track).resizable().scaledToFill()
                        .frame(width: proxy.size.width, height: height).clipped()
                } else {
                    config.trackColor
                }
                Group {
                    if let image = config.progressImage {
                        Image(image).resizable().scaledToFill()
                    } else {
                        LinearGradient(colors: fill, startPoint: .leading, endPoint: .trailing)
                    }
                }
                .frame(width: proxy.size.width * value, height: height)
                .clipped()
            }
            .frame(height: height)
            .clipShape(shape)
            .frame(maxHeight: .infinity)
        }
        .frame(height: height)
        .animation(.easeInOut(duration: config.animationDuration), value: value)
        .accessibilityElement()
        .accessibilityValue("\(Int(round(value * 100)))%")
    }
}

struct SUILineProgress_Previews: PreviewProvider {
    static var previews: some View {
        VStack(spacing: 16) {
            SUILineProgress(progress: 0.1)
            SUILineProgress(progress: 0.6)
        }
        .padding()
        .previewLayout(.sizeThatFits)
    }
}
