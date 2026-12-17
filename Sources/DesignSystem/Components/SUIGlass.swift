import SwiftUI

/// Thay cho `V5GlassBackground` / `v5Glass`: nền glass thuần SwiftUI.
/// iOS 26 dùng Liquid Glass của hệ thống; bản cũ dùng material + lớp phủ trắng + viền sáng.
struct SUIGlass: View {
    var cornerRadius: CGFloat = 20
    var showsShadow = true
    var shadowStyle: SUIShadow = .lg
    var overlayColor: Color?
    var usesClearGlass = false

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: cornerRadius)
        glass(shape)
            .overlay(shape.fill(overlayColor ?? Color.white.opacity(0.2)))
            .modifier(SUIOptionalShadow(style: showsShadow ? shadowStyle : nil))
            .allowsHitTesting(false)
    }

    @ViewBuilder
    private func glass(_ shape: RoundedRectangle) -> some View {
        #if compiler(>=6.2)
        if #available(iOS 26.0, *) {
            Color.clear.glassEffect(usesClearGlass ? .clear : .regular, in: shape)
        } else {
            fallback(shape)
        }
        #else
        fallback(shape)
        #endif
    }

    private func fallback(_ shape: RoundedRectangle) -> some View {
        shape.fill(usesClearGlass ? .ultraThinMaterial : .thinMaterial)
            .environment(\.colorScheme, .light)
            .overlay(shape.stroke(Color.white.opacity(0.5), lineWidth: 1))
    }
}

private struct SUIOptionalShadow: ViewModifier {
    let style: SUIShadow?
    func body(content: Content) -> some View {
        if let style { content.suiShadow(style) } else { content }
    }
}

extension View {
    /// Nền glass SwiftUI; cùng tham số chính với `v5Glass`.
    func suiGlass(
        cornerRadius: CGFloat = 20,
        showsShadow: Bool = true,
        shadowStyle: SUIShadow = .lg,
        overlayColor: Color? = nil,
        usesClearGlass: Bool = false
    ) -> some View {
        background(SUIGlass(cornerRadius: cornerRadius, showsShadow: showsShadow, shadowStyle: shadowStyle,
                            overlayColor: overlayColor, usesClearGlass: usesClearGlass))
    }
}

struct SUIGlass_Previews: PreviewProvider {
    static var previews: some View {
        Text(verbatim: "Glass")
            .padding(24)
            .suiGlass(cornerRadius: 16)
            .padding(32)
            .background(LinearGradient(colors: [.blue, .purple], startPoint: .top, endPoint: .bottom))
            .previewLayout(.sizeThatFits)
    }
}
