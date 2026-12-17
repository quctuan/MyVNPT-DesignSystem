import SwiftUI

/// Màu theo ngưỡng phần trăm: từ `minimumPercentage` trở lên dùng `colors`.
struct SUIProgressColorRule {
    var minimumPercentage: CGFloat
    var colors: [Color]
}

/// Cấu hình chung cho thanh tiến độ ngang và vòng tròn.
struct SUIProgressConfig {
    var trackColor = Color(hex: "#EDEDED")
    var progressColors = [Color(hex: "#3079FF"), Color(hex: "#83AFFF")]
    var lowProgressColors = [Color(hex: "#FF5040"), Color(hex: "#FF9187")]
    /// Dưới hoặc bằng ngưỡng này (và > 0) thì dùng `lowProgressColors`. Đơn vị phần trăm.
    var lowProgressThreshold: CGFloat = 20
    var colorRules: [SUIProgressColorRule] = []
    var trackImage: String?
    var progressImage: String?
    var centerImage: String? = "ic_arrow_right_arrow_left_line"
    var centerImageTint: Color?
    var lineHeight: CGFloat = 12
    var lineCornerRadius: CGFloat?
    var circleLineWidth: CGFloat = 12
    /// Góc bắt đầu của vòng, tính bằng radian (mặc định 12 giờ).
    var circleStartAngle: CGFloat = -.pi / 2
    var circleClockwise = false
    var centerImageSize = CGSize(width: 24, height: 24)
    var animationDuration: TimeInterval = 0.25

    static var standard: SUIProgressConfig { SUIProgressConfig() }

    static var circle: SUIProgressConfig {
        var config = SUIProgressConfig()
        config.trackColor = .white
        return config
    }

    func colors(forPercentage percentage: CGFloat) -> [Color] {
        let value = max(0, min(100, percentage.isFinite ? percentage : 0))
        if let rule = colorRules
            .filter({ value >= $0.minimumPercentage && !$0.colors.isEmpty })
            .max(by: { $0.minimumPercentage < $1.minimumPercentage }) {
            return rule.colors
        }
        if value > 0, value <= lowProgressThreshold, !lowProgressColors.isEmpty { return lowProgressColors }
        return progressColors
    }
}

/// Vòng tiến độ. `progress` từ 0 đến 1; đặt kích thước bằng `.frame`.
struct SUICircleProgress: View {
    var progress: CGFloat
    var config = SUIProgressConfig.circle

    var body: some View {
        let value = max(0, min(1, progress.isFinite ? progress : 0))
        ZStack {
            Circle().stroke(config.trackColor, lineWidth: config.circleLineWidth)
            Circle()
                .trim(from: 0, to: value)
                .stroke(
                    AngularGradient(colors: config.colors(forPercentage: value * 100), center: .center),
                    style: StrokeStyle(lineWidth: config.circleLineWidth, lineCap: .round)
                )
                .rotationEffect(.radians(Double(config.circleStartAngle)))
                .scaleEffect(x: config.circleClockwise ? 1 : -1, y: 1)
            if let name = config.centerImage {
                Image(name)
                    .renderingMode(config.centerImageTint == nil ? .original : .template)
                    .resizable()
                    .scaledToFit()
                    .foregroundColor(config.centerImageTint)
                    .frame(width: config.centerImageSize.width, height: config.centerImageSize.height)
            }
        }
        .padding(config.circleLineWidth / 2)
        .animation(.easeInOut(duration: config.animationDuration), value: value)
        .accessibilityElement()
        .accessibilityValue("\(Int(value * 100))%")
    }
}

struct SUIProgress_Previews: PreviewProvider {
    static var previews: some View {
        HStack {
            SUICircleProgress(progress: 0.7).frame(width: 96, height: 96)
            SUICircleProgress(progress: 0.1).frame(width: 96, height: 96)
        }
        .padding(16)
        .previewLayout(.sizeThatFits)
    }
}
