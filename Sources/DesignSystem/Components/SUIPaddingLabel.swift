import SwiftUI

/// Thay cho `V5PaddingLabel`: chữ có đệm (mặc định 2/8 như bản UIKit). Nền, bo góc do nơi dùng gắn thêm.
struct SUIPaddingLabel: View {
    let text: String
    var style: SUITextStyle = .captionDefaultRegular
    var color: Color = SUIColor.Content.neutral_strong.color
    var insets = EdgeInsets(top: 2, leading: 8, bottom: 2, trailing: 8)

    var body: some View {
        Text(verbatim: text)
            .suiTextStyle(style)
            .foregroundColor(color)
            .padding(insets)
    }
}

struct SUIPaddingLabel_Previews: PreviewProvider {
    static var previews: some View {
        SUIPaddingLabel(text: "Mới")
            .background(Capsule().fill(SUIColor.Background.neutral_light.color))
            .padding()
            .previewLayout(.sizeThatFits)
    }
}
