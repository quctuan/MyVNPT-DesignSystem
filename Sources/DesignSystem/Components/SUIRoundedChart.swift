import SwiftUI

/// Cấu hình biểu đồ vòng cung.
struct SUIRoundedChartConfig {
    var backgroundColor = Color(hex: "#EAF6FF")
    var backgroundCircleFillColor = Color(hex: "#DDEAF4").opacity(0.55)
    var backgroundCircleStrokeColor = Color(hex: "#C8D6E3").opacity(0.45)
    var backgroundCircleLineWidth: CGFloat = 2
    var trackGradientColors = [Color(hex: "#F5FAFE"), Color(hex: "#B0C4D8")]
    var trackGradientLocations: [CGFloat] = [0, 0.93]
    var trackGradientStartPoint = CGPoint(x: 0.5, y: -0.054)
    var trackGradientEndPoint = CGPoint(x: 0.5, y: 1.4)
    var arcBorderColor = Color(hex: "#767474").opacity(0.1)
    var arcBorderWidth: CGFloat = 1
    var progressRedThreshold: CGFloat = 0.15
    var progressGradientZero = [Color(hex: "#F5FAFE"), Color(hex: "#B0C4D8")]
    var progressGradientRed = [Color(hex: "#EA6060"), Color(hex: "#F77878"), Color(hex: "#F9C9C9")]
    var progressGradientBlue = [Color(hex: "#3079FF"), Color(hex: "#78B8F7"), Color(hex: "#C9E1F9")]
    var progressGradientLocations: [CGFloat] = [0, 0.55, 1]
    var outerRadiusWidthRatio: CGFloat = 0.47
    var outerRadiusHeightRatio: CGFloat = 1.17
    var lineWidthRatio: CGFloat = 0.32
    var centerYOffset: CGFloat = 18
    var innerRingImageName = "ic_chart_inner_ring"
    var innerRingRadiusOffset: CGFloat = 0.58
    var innerRingBottomOffset: CGFloat = 0.14
    var animationDuration: TimeInterval = 0.55
    var heightRatio: CGFloat = 0.43
}

/// Biểu đồ vòng cung nửa trên.
struct SUIRoundedChart: View {
    var progress: CGFloat
    var configuration = SUIRoundedChartConfig()

    private struct Geo {
        let center: CGPoint
        let outer: CGFloat
        let lineWidth: CGFloat
        var arcRadius: CGFloat { outer - lineWidth / 2 }

        init(size: CGSize, c: SUIRoundedChartConfig) {
            center = CGPoint(x: size.width / 2, y: size.height + c.centerYOffset)
            outer = min(size.width * c.outerRadiusWidthRatio, size.height * c.outerRadiusHeightRatio)
            lineWidth = outer * c.lineWidthRatio
        }
    }

    /// Nửa trên của hình tròn tâm `center`. SwiftUI đảo chiều `clockwise` so với UIKit, nên `false` mới đi qua đỉnh.
    private struct Wedge: Shape {
        let geo: Geo
        func path(in rect: CGRect) -> Path {
            var path = Path()
            path.addArc(center: geo.center, radius: geo.outer, startAngle: .radians(.pi), endAngle: .radians(2 * .pi), clockwise: false)
            path.addLine(to: geo.center)
            path.closeSubpath()
            return path
        }
    }

    private struct Arc: Shape {
        let geo: Geo
        var fraction: CGFloat
        var animatableData: CGFloat {
            get { fraction }
            set { fraction = newValue }
        }
        func path(in rect: CGRect) -> Path {
            var path = Path()
            path.addArc(center: geo.center, radius: geo.arcRadius, startAngle: .radians(.pi),
                        endAngle: .radians(.pi + Double(fraction) * .pi), clockwise: false)
            return path
        }
    }

    private struct Band: Shape {
        let geo: Geo
        func path(in rect: CGRect) -> Path {
            var path = Path()
            path.addArc(center: geo.center, radius: geo.outer, startAngle: .radians(.pi), endAngle: .radians(2 * .pi), clockwise: false)
            path.addArc(center: geo.center, radius: geo.outer - geo.lineWidth, startAngle: .radians(2 * .pi), endAngle: .radians(.pi), clockwise: true)
            path.closeSubpath()
            return path
        }
    }

    private func gradient(_ colors: [Color], _ locations: [CGFloat]) -> Gradient {
        Gradient(stops: zip(colors, locations).map { .init(color: $0.0, location: $0.1) })
    }

    var body: some View {
        let c = configuration
        let value = max(0, min(1, progress))
        let colors = value <= 0 ? c.progressGradientZero : (value <= c.progressRedThreshold ? c.progressGradientRed : c.progressGradientBlue)

        GeometryReader { proxy in
            let size = proxy.size
            let geo = Geo(size: size, c: c)
            // Điểm gradient của track tính theo vùng cung, rồi quy về toạ độ đơn vị của view.
            let arcTop = geo.center.y - geo.outer
            let arcHeight = size.height - arcTop
            let trackStart = c.trackGradientStartPoint
            let trackEnd = c.trackGradientEndPoint
            let trackStartPoint = UnitPoint(x: trackStart.x, y: (arcTop + trackStart.y * arcHeight) / max(size.height, 1))
            let trackEndPoint = UnitPoint(x: trackEnd.x, y: (arcTop + trackEnd.y * arcHeight) / max(size.height, 1))
            ZStack {
                c.backgroundColor
                Wedge(geo: geo)
                    .fill(c.backgroundCircleFillColor)
                Wedge(geo: geo)
                    .stroke(c.backgroundCircleStrokeColor, lineWidth: c.backgroundCircleLineWidth)
                innerRing(geo: geo, c: c)
                Arc(geo: geo, fraction: 1)
                    .stroke(
                        LinearGradient(gradient: gradient(c.trackGradientColors, c.trackGradientLocations),
                                       startPoint: trackStartPoint, endPoint: trackEndPoint),
                        style: StrokeStyle(lineWidth: geo.lineWidth, lineCap: .butt)
                    )
                Arc(geo: geo, fraction: value <= 0 ? 0.001 : value)
                    .stroke(
                        LinearGradient(gradient: gradient(colors, c.progressGradientLocations),
                                       startPoint: .top, endPoint: .bottom),
                        style: StrokeStyle(lineWidth: geo.lineWidth, lineCap: .butt)
                    )
                if c.arcBorderWidth > 0 {
                    Band(geo: geo).stroke(c.arcBorderColor, style: StrokeStyle(lineWidth: c.arcBorderWidth, lineJoin: .round))
                }
            }
            .frame(width: size.width, height: size.height)
            .clipped()
            .animation(.easeInOut(duration: c.animationDuration), value: value)
        }
        .aspectRatio(1 / c.heightRatio, contentMode: .fit)
    }

    private func innerRing(geo: Geo, c: SUIRoundedChartConfig) -> some View {
        // Không đọc được kích thước ảnh nếu không qua UIKit, nên cho ảnh tự co theo bề rộng và bám đáy vòng.
        let width = (geo.arcRadius - geo.lineWidth * c.innerRingRadiusOffset) * 2
        return Image(c.innerRingImageName)
            .resizable().scaledToFit()
            .frame(width: width)
            .frame(height: geo.center.y, alignment: .bottom)
            .position(x: geo.center.x, y: geo.center.y / 2 - geo.lineWidth * c.innerRingBottomOffset)
    }
}

struct SUIRoundedChart_Previews: PreviewProvider {
    static var previews: some View {
        VStack {
            SUIRoundedChart(progress: 0.1)
            SUIRoundedChart(progress: 0.6)
        }
        .padding()
        .previewLayout(.sizeThatFits)
    }
}
