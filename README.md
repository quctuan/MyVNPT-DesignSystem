# MyVNPT Design System (SwiftUI)

Bản trích riêng phần FE của MyVNPT V5: token, component SwiftUI và asset thiết kế. Không chứa code nghiệp vụ hay API.

- `Sources/DesignSystem/Core` — token (màu, gradient, layout, typography) và tiện ích
- `Sources/DesignSystem/Components` — component SwiftUI, mỗi file có Preview
- `Sources/DesignSystem/Resources/Assets.xcassets` — icon, illustration, ảnh component
- Điểm nối với app chủ: `Core/SUIEnvironment.swift`
- `React/` — bản React của toàn bộ component ở trên (chuyển đổi 1:1, xem `React/README.md`)

Font SF Pro Display không kèm theo (bản quyền Apple); SwiftUI tự rơi về font hệ thống.
Catalog app (T2) và trang web tĩnh (T3) chưa làm.
