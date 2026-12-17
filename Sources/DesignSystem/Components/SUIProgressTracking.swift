import SwiftUI

/// Thay cho `V5ProgressTracking`: các bước ngang, bước đã tới (`<= currentStep`) tô màu thương hiệu.
struct SUIProgressTracking: View {
    let titles: [String]
    let currentStep: Int
    let selectedImages: [String]
    let normalImages: [String]

    var body: some View {
        HStack(alignment: .top, spacing: 0) {
            ForEach(titles.indices, id: \.self) { index in
                let selected = index <= currentStep
                VStack(spacing: SUISpacing.x8.value) {
                    HStack(spacing: SUISpacing.x4.value) {
                        Image(imageName(at: index, selected: selected))
                            .resizable().frame(width: 20, height: 20)
                        if index < titles.count - 1 {
                            Rectangle()
                                .fill(selected ? SUIColor.Brand.s400 : Color(hex: "#D1D1D6"))
                                .frame(height: 2)
                        }
                    }
                    .frame(height: 24)
                    Text(verbatim: titles[index])
                        .suiFont(.medium, size: .xs)
                        .foregroundColor(selected ? SUIColor.Brand.s400 : SUIColor.Gray.s900)
                        .multilineTextAlignment(.center)
                        .frame(maxWidth: .infinity)
                }
                .frame(maxWidth: .infinity)
            }
        }
    }

    /// Thiếu ảnh ở vị trí `index` thì dùng ảnh đầu tiên, như `updateSelectedView`.
    private func imageName(at index: Int, selected: Bool) -> String {
        let images = selected ? selectedImages : normalImages
        return images.indices.contains(index) ? images[index] : (images.first ?? "")
    }
}

struct SUIProgressTracking_Previews: PreviewProvider {
    static var previews: some View {
        SUIProgressTracking(titles: ["Một", "Hai", "Ba"], currentStep: 1, selectedImages: ["checkbox_active"], normalImages: ["checkbox_base"])
            .padding(16)
            .previewLayout(.sizeThatFits)
    }
}
