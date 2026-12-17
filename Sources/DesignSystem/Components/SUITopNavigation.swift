import SwiftUI

enum SUITopNavigationMode: Equatable {
    case native(supportIcon: String = "ic_headphone_mic_line", homeIcon: String = "ic_house_line")
    case nativeButton(icon: String, title: String)
    case textButton(title: String)
    case miniApp(moreIcon: String = "ic_ellipsis_horizontal_line", closeIcon: String = "ic_xmark_small_line")
}

struct SUITopNavigationModel: Equatable {
    var title: String?
    var showsLeftButton = true
    var showsPageName = true
    var showsRightButton = false
    var showsAdditionalButton = false
    var leftButtonIcon = "ic_arrow_left_line"
    var additionalButtonIcon = "ic_arrow_curve_up_right_line"
    var additionalButtonAccessibilityLabel: String?
    var mode = SUITopNavigationMode.native()
    var badgeCount: Int?
}

/// Hành động các nút của thanh điều hướng. `nil` thì back/home/hỗ trợ đi qua `SUINavigator` trong environment.
struct SUITopNavigationActions {
    var onBack: (() -> Void)?
    var onAdditional: (() -> Void)?
    var onSupport: (() -> Void)?
    var onHome: (() -> Void)?
    var onMainButton: (() -> Void)?
    var onMore: (() -> Void)?
    var onClose: (() -> Void)?
}

/// Thanh điều hướng trên cùng. Hành động để `nil` thì đi qua `SUINavigator` (back / về trang chủ / mở hỗ trợ).
struct SUITopNavigation: View {
    @Environment(\.suiNavigator) private var nav

    let model: SUITopNavigationModel
    var actions = SUITopNavigationActions()

    static let height: CGFloat = 56

    var body: some View {
        HStack(spacing: SUISpacing.x8.value) {
            if model.showsLeftButton {
                glassButton(icon: model.leftButtonIcon, label: nil) {
                    if let onBack = actions.onBack { onBack() } else { nav.pop() }
                }
            }
            if model.showsPageName, let title = model.title, !title.isEmpty {
                Text(verbatim: title)
                    .suiFont(.bold, size: .lg, lineHeight: .lg)
                    .foregroundColor(SUIColor.Content.neutral_strong.color)
                    .lineLimit(1)
            }
            if let count = model.badgeCount, count > 0 {
                Text(verbatim: "\(count)")
                    .suiFont(.bold, size: .xs)
                    .foregroundColor(SUIColor.Content.neutral_white.color)
                    .padding(.horizontal, 6).frame(minWidth: 20, minHeight: 20)
                    .background(Capsule().fill(SUIColor.Background.danger_strong.color))
                    .overlay(Capsule().stroke(Color.white, lineWidth: 1))
            }
            Spacer(minLength: 0)
            if model.showsAdditionalButton {
                glassButton(icon: model.additionalButtonIcon, label: model.additionalButtonAccessibilityLabel) {
                    actions.onAdditional?()
                }
            }
            if model.showsRightButton { rightPill }
        }
        .padding(.horizontal, SUISpacing.x16.value)
        .frame(height: Self.height)
    }

    private func glassButton(icon: String, label: String?, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(icon).renderingMode(.template)
                .foregroundColor(SUIColor.Content.neutral_strong.color)
                .frame(width: 32, height: 32)
                .suiGlass(cornerRadius: 16, shadowStyle: .md)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label ?? "")
    }

    @ViewBuilder
    private var rightPill: some View {
        switch model.mode {
        case let .native(supportIcon, homeIcon):
            pill {
                iconButton(supportIcon, "sim_btn_support".suiLocalized) { if let a = actions.onSupport { a() } else { nav.showSupport() } }
                divider
                iconButton(homeIcon, "back_to_home_schedule_store".suiLocalized) { if let a = actions.onHome { a() } else { nav.backToHome() } }
            }
        case let .nativeButton(icon, title):
            pill {
                Button { actions.onMainButton?() } label: {
                    HStack(spacing: 4) {
                        Image(icon).renderingMode(.original)
                        titleText(title)
                    }.padding(.horizontal, 10).frame(height: 32)
                }
                .buttonStyle(.plain)
                .accessibilityLabel(title)
            }
        case let .textButton(title):
            pill {
                Button { actions.onMainButton?() } label: {
                    titleText(title).padding(.horizontal, 10).frame(height: 32)
                }
                .buttonStyle(.plain)
                .accessibilityLabel(title)
            }
        case let .miniApp(moreIcon, closeIcon):
            pill {
                iconButton(moreIcon, "GR_8".suiLocalized) { actions.onMore?() }
                divider
                iconButton(closeIcon, "Đóng".suiLocalized) { actions.onClose?() }
            }
        }
    }

    private func titleText(_ title: String) -> some View {
        Text(verbatim: title)
            .suiFont(.bold, size: .sm, lineHeight: .sm)
            .foregroundColor(SUIColor.Content.neutral_strong.color)
            .lineLimit(1)
    }

    private func pill<Content: View>(@ViewBuilder _ content: () -> Content) -> some View {
        HStack(spacing: 0, content: content).suiGlass(cornerRadius: 16, shadowStyle: .md)
    }

    private func iconButton(_ icon: String, _ label: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(icon).renderingMode(.original).frame(width: 40, height: 32)
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
    }

    private var divider: some View {
        RoundedRectangle(cornerRadius: 0.5).fill(Color(hex: "#0000001A")).frame(width: 1, height: 16)
    }
}

/// Khung màn: nền, top navigation và nội dung. `navigationOverlaysContent` cho nội dung chạy dưới thanh.
struct SUIScaffold<Content: View>: View {
    private let navigation: SUITopNavigationModel
    private let background: SUIGradient?
    private let navigationOverlaysContent: Bool
    private let navigationActions: SUITopNavigationActions
    private let content: Content

    init(
        navigation: SUITopNavigationModel,
        background: SUIGradient? = .linearBG02,
        navigationOverlaysContent: Bool = false,
        navigationActions: SUITopNavigationActions = SUITopNavigationActions(),
        @ViewBuilder content: () -> Content
    ) {
        self.navigation = navigation
        self.background = background
        self.navigationOverlaysContent = navigationOverlaysContent
        self.navigationActions = navigationActions
        self.content = content()
    }

    var body: some View {
        ZStack(alignment: .top) {
            if let background {
                SUIGradientFill(gradient: background).ignoresSafeArea()
            }
            content
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
                .padding(.top, navigationOverlaysContent ? 0 : SUITopNavigation.height)
            SUITopNavigation(model: navigation, actions: navigationActions)
        }
    }
}

struct SUITopNavigation_Previews: PreviewProvider {
    static var previews: some View {
        SUIScaffold(navigation: SUITopNavigationModel(title: "Tiêu đề", showsRightButton: true)) {
            Text(verbatim: "Nội dung").padding()
        }
        .previewDisplayName("Native")
    }
}
