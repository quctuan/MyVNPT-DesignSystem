import SwiftUI
import ImageIO

/// Tải ảnh không dùng UIKit: URLSession + NSCache, giải mã bằng ImageIO (có WebP từ iOS 14).
/// Máy chủ `*.myvnpt.com.vn` trả HTTP 421 khi HTTP/2 gộp kết nối, nên gặp 421 thì thử lại bằng session ephemeral mới.
actor SUIImageLoader {
    static let shared = SUIImageLoader()

    private let cache = NSCache<NSString, CGImageBox>()
    private let session: URLSession
    private var inflight: [String: Task<CGImage?, Never>] = [:]

    private final class CGImageBox {
        let image: CGImage
        init(_ image: CGImage) { self.image = image }
    }

    private init() {
        let config = URLSessionConfiguration.default
        config.urlCache = URLCache(memoryCapacity: 20 << 20, diskCapacity: 200 << 20)
        config.requestCachePolicy = .returnCacheDataElseLoad
        session = URLSession(configuration: config)
        cache.countLimit = 200
    }

    func image(for urlString: String) async -> CGImage? {
        let key = urlString as NSString
        if let hit = cache.object(forKey: key) { return hit.image }
        if let task = inflight[urlString] { return await task.value }
        let task = Task<CGImage?, Never> { await self.download(urlString) }
        inflight[urlString] = task
        let image = await task.value
        inflight[urlString] = nil
        if let image { cache.setObject(CGImageBox(image), forKey: key) }
        return image
    }

    private func download(_ urlString: String) async -> CGImage? {
        guard let url = URL(string: urlString) ?? urlString.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed).flatMap(URL.init) else {
            return nil
        }
        var data: Data?
        if let (body, response) = try? await session.data(from: url) {
            if (response as? HTTPURLResponse)?.statusCode == 421 {
                data = try? await URLSession(configuration: .ephemeral).data(from: url).0
            } else if (response as? HTTPURLResponse).map({ (200..<300).contains($0.statusCode) }) ?? true {
                data = body
            }
        }
        guard let data, let source = CGImageSourceCreateWithData(data as CFData, nil) else { return nil }
        return CGImageSourceCreateImageAtIndex(source, 0, nil)
    }
}

/// Ảnh mặc định theo tỉ lệ khung (asset trong `V5Assets.xcassets/Default`).
enum SUIImageRatio {
    case square, wide, portrait, landscape, avatar, voucherThumb, voucherLine

    var assetName: String {
        switch self {
        case .square: return "popup_default_ratio11"
        case .wide: return "popup_default_ratio21"
        case .portrait: return "popup_default_ratio34"
        case .landscape: return "popup_default_ratio43"
        case .avatar: return "ic_avatar_default_user"
        case .voucherThumb: return "Thumb_Voucher_Default_List"
        case .voucherLine: return "ic_voucher_line_default"
        }
    }
}

/// Ảnh từ URL hoặc tên asset. URL thì tải qua `SUIImageLoader`; trước khi có ảnh hiện `placeholder`, tải hỏng hiện `fallback`.
struct SUIRemoteImage: View {
    let urlString: String
    var placeholder: String?
    var fallback: SUIImageRatio?
    var tint: Color?
    var contentMode: ContentMode = .fill

    @State private var loaded: CGImage?
    @State private var failed = false

    private var trimmed: String { urlString.trimmingCharacters(in: .whitespacesAndNewlines) }
    private var isRemote: Bool { trimmed.lowercased().hasPrefix("http") }

    var body: some View {
        content
            .clipped()
            .task(id: trimmed) { await load() }
    }

    @ViewBuilder
    private var content: some View {
        if let loaded {
            styled(Image(decorative: loaded, scale: 1))
        } else if !isRemote, !trimmed.isEmpty {
            styled(Image(trimmed))
        } else if failed, let fallback {
            styled(Image(fallback.assetName))
        } else if let placeholder {
            styled(Image(placeholder))
        } else {
            Color.clear
        }
    }

    @ViewBuilder
    private func styled(_ image: Image) -> some View {
        if let tint {
            image.renderingMode(.template).resizable().aspectRatio(contentMode: contentMode).foregroundColor(tint)
        } else {
            image.resizable().aspectRatio(contentMode: contentMode)
        }
    }

    private func load() async {
        loaded = nil
        failed = false
        guard isRemote else { return }
        let image = await SUIImageLoader.shared.image(for: trimmed)
        guard !Task.isCancelled else { return }
        if let image { loaded = image } else { failed = true }
    }
}

/// Icon theo tên asset, hoặc URL (icon CMS).
struct SUIIcon: View {
    let name: String
    let size: CGFloat
    var tint: Color?

    var body: some View {
        if !name.isEmpty {
            SUIRemoteImage(urlString: name, tint: tint, contentMode: .fit)
                .frame(width: size, height: size)
        }
    }
}

struct SUIRemoteImage_Previews: PreviewProvider {
    static var previews: some View {
        SUIRemoteImage(urlString: "", placeholder: "popup_default_ratio21", contentMode: .fit)
            .frame(width: 110, height: 101)
            .padding()
            .previewLayout(.sizeThatFits)
    }
}
