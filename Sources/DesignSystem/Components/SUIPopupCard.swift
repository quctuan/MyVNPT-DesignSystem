import SwiftUI

/// Dữ liệu popup. `topIcon` là tên asset (ảnh trang trí cao 80, không đóng được).
struct SUIPopupData {
    var iconClose: String?
    var title: String?
    var message: String?
    var imgContent: String?
    var topIcon: String?
    var actionLeft: String?
    var actionRight: String?
    var highlightTexts: [String] = []
    var highlightColors: [Color] = []
    var borderColorsLeft: [Color] = []
    var borderColorsRight: [Color] = []
}

/// Nội dung popup. Việc present/overlay do nơi gắn lo.
struct SUIPopupCard: View {
    let data: SUIPopupData
    var leftStyle: SUIButtonStyle = .defaultTertiary
    var rightStyle: SUIButtonStyle = .defaultPrimary
    var onClose: () -> Void = {}
    var onLeft: () -> Void = {}
    var onRight: () -> Void = {}

    var body: some View {
        VStack(spacing: SUISpacing.x16.value) {
            header
            if hasText {
                VStack(spacing: SUISpacing.x8.value) {
                    if let title = data.title, !title.isEmpty {
                        Text(verbatim: title)
                            .suiFont(.bold, size: .lg, lineHeight: .lg)
                            .foregroundColor(SUIColor.Content.neutral_strong.color)
                            .multilineTextAlignment(.center)
                    }
                    if let message = data.message, !message.isEmpty { messageView(message) }
                }
            }
            if let image = data.imgContent, !image.isEmpty {
                SUIRemoteImage(urlString: image, contentMode: .fit)
                    .aspectRatio(16.0 / 9.0, contentMode: .fit)
            }
            if hasLeft || hasRight {
                HStack(spacing: SUISpacing.x12.value) {
                    if let left = data.actionLeft, !left.isEmpty {
                        button(left, style: leftStyle, border: data.borderColorsLeft, action: onLeft)
                    }
                    if let right = data.actionRight, !right.isEmpty {
                        button(right, style: rightStyle, border: data.borderColorsRight, action: onRight)
                    }
                }
            }
        }
        .padding(SUISpacing.x20.value)
        .frame(maxWidth: .infinity)
        .background(Color.white)
        .clipShape(RoundedRectangle(cornerRadius: 20))
    }

    private var hasText: Bool { !(data.title ?? "").isEmpty || !(data.message ?? "").isEmpty }
    private var hasLeft: Bool { !(data.actionLeft ?? "").isEmpty }
    private var hasRight: Bool { !(data.actionRight ?? "").isEmpty }

    /// `topIcon` là ảnh trang trí cao 80 và không đóng được; còn lại là nút đóng.
    @ViewBuilder
    private var header: some View {
        if let top = data.topIcon {
            Image(top).resizable().scaledToFit().frame(height: 80)
        } else if let close = data.iconClose, !close.isEmpty {
            Button(action: onClose) { Image(close) }
                .buttonStyle(.plain)
                .frame(maxWidth: .infinity, alignment: .trailing)
        }
    }

    @ViewBuilder
    private func messageView(_ message: String) -> some View {
        if data.highlightTexts.isEmpty {
            Text(verbatim: message)
                .suiFont(.regular, size: .md, lineHeight: .md)
                .foregroundColor(SUIColor.Content.neutral_medium.color)
                .multilineTextAlignment(.center)
        } else {
            SUIHighlightText(
                message, style: .bodyMdRegular, color: SUIColor.Content.neutral_medium.color,
                highlights: data.highlightTexts.enumerated().map { index, text in
                    SUITextHighlight(
                        text: text,
                        color: data.highlightColors.indices.contains(index) ? data.highlightColors[index] : SUIColor.Content.neutral_strong.color,
                        weight: .bold
                    )
                }
            )
            .multilineTextAlignment(.center)
        }
    }

    private func button(_ title: String, style: SUIButtonStyle, border: [Color], action: @escaping () -> Void) -> some View {
        SUIButton(title: title, style: style, size: .large, action: action)
            // Không có màu viền thì không vẽ.
            .overlay(Group { if !border.isEmpty { Color.clear.suiGradientBorder(colors: border, cornerRadius: 24) } })
            .frame(maxWidth: .infinity)
    }
}

struct SUIPopupCard_Previews: PreviewProvider {
    static var previews: some View {
        SUIPopupCard(data: SUIPopupData(title: "Xác nhận", message: "Bạn có chắc chắn?", actionLeft: "Huỷ", actionRight: "Đồng ý"))
            .padding(16)
            .previewLayout(.sizeThatFits)
    }
}
