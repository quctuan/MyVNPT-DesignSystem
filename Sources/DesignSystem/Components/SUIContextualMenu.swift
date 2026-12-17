import SwiftUI

/// Mục của menu ngữ cảnh.
struct SUIMenuItem {
    let title: String
    let icon: String
}

enum SUIMenuSection {
    case selection(title: String?, items: [SUIMenuItem], selectedIndex: Int?)
    case navigation(title: String?, items: [SUIMenuItem])
    case quickActions(items: [SUIMenuItem])
}

enum SUIMenuEvent {
    case selection(sectionIndex: Int, itemIndex: Int, item: SUIMenuItem)
    case navigation(sectionIndex: Int, itemIndex: Int, item: SUIMenuItem)
    case quickAction(sectionIndex: Int, itemIndex: Int, item: SUIMenuItem)
}

struct SUIMenuConfig {
    var sections: [SUIMenuSection]
    var dismissesOnAction = true
    var preferredWidth: CGFloat?
    var maximumHeight: CGFloat?
    var cornerRadius: CGFloat?
    var selectionIconSize: CGFloat?
    var selectionItemSpacing: CGFloat?
    var sectionTitleSpacing: CGFloat?
    var sectionTitleTextStyle: SUITextStyle?
}

/// Nội dung menu ngữ cảnh. Định vị, overlay và chạm ngoài để đóng do nơi gắn lo.
struct SUIContextualMenu: View {
    let config: SUIMenuConfig
    var onAction: (SUIMenuEvent) -> Void = { _ in }
    var onDismiss: () -> Void = {}

    // Chỉ số đã chọn theo từng section; khởi tạo từ config, đổi ngay khi bấm.
    @State private var selected: [Int: Int]

    init(
        config: SUIMenuConfig,
        onAction: @escaping (SUIMenuEvent) -> Void = { _ in },
        onDismiss: @escaping () -> Void = {}
    ) {
        self.config = config
        self.onAction = onAction
        self.onDismiss = onDismiss
        var initial: [Int: Int] = [:]
        for (index, section) in config.sections.enumerated() {
            if case let .selection(_, items, selectedIndex) = section,
               let selectedIndex, items.indices.contains(selectedIndex) {
                initial[index] = selectedIndex
            }
        }
        _selected = State(initialValue: initial)
    }

    var body: some View {
        ScrollView(showsIndicators: false) {
            VStack(alignment: .leading, spacing: 0) {
                ForEach(config.sections.indices, id: \.self) { index in
                    if index > 0 {
                        Rectangle()
                            .fill(SUIColor.Border.neutral_light.color)
                            .frame(height: 1)
                            .padding(.vertical, SUISpacing.x8.value)
                    }
                    section(config.sections[index], at: index)
                }
            }
            .padding(SUISpacing.x16.value)
        }
        .frame(width: config.preferredWidth ?? 280)
        .frame(maxHeight: config.maximumHeight)
        .background(Color.white)
        .clipShape(RoundedRectangle(cornerRadius: config.cornerRadius ?? 16, style: .continuous))
        .suiShadow(.lg)
    }

    @ViewBuilder
    private func section(_ section: SUIMenuSection, at sectionIndex: Int) -> some View {
        switch section {
        case let .selection(title, items, _):
            titled(title) {
                ForEach(items.indices, id: \.self) { itemIndex in
                    selectionRow(items[itemIndex], sectionIndex: sectionIndex, itemIndex: itemIndex)
                }
            }
        case let .navigation(title, items):
            titled(title) {
                ForEach(items.indices, id: \.self) { itemIndex in
                    row(items[itemIndex], trailing: "ic_chevron_right_line") {
                        fire(.navigation(sectionIndex: sectionIndex, itemIndex: itemIndex, item: items[itemIndex]))
                    }
                }
            }
        case let .quickActions(items):
            HStack(alignment: .top, spacing: SUISpacing.x12.value) {
                ForEach(items.indices, id: \.self) { itemIndex in
                    SUICircularButton(icon: items[itemIndex].icon, title: items[itemIndex].title) {
                        fire(.quickAction(sectionIndex: sectionIndex, itemIndex: itemIndex, item: items[itemIndex]))
                    }
                    .frame(maxWidth: .infinity)
                }
            }
            .frame(minHeight: 80)
        }
    }

    private func selectionRow(_ item: SUIMenuItem, sectionIndex: Int, itemIndex: Int) -> some View {
        let isSelected = selected[sectionIndex] == itemIndex
        let iconSize = config.selectionIconSize ?? 24
        return Button {
            selected[sectionIndex] = itemIndex
            fire(.selection(sectionIndex: sectionIndex, itemIndex: itemIndex, item: item))
        } label: {
            HStack(spacing: config.selectionItemSpacing ?? SUISpacing.x8.value) {
                SUIIcon(name: item.icon.trimmingCharacters(in: .whitespacesAndNewlines), size: iconSize)
                Text(verbatim: item.title)
                    .suiFont(.medium, size: .md, lineHeight: .md)
                    .foregroundColor(SUIColor.Content.neutral_strong.color)
                    .frame(maxWidth: .infinity, alignment: .leading)
                Image(isSelected ? "illus_radio_seleced" : "radio_option_base")
                    .resizable().scaledToFit().frame(width: iconSize, height: iconSize)
            }
            .frame(minHeight: 48)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityAddTraits(isSelected ? .isSelected : [])
    }

    private func row(_ item: SUIMenuItem, trailing: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: SUISpacing.x8.value) {
                SUIIcon(name: item.icon.trimmingCharacters(in: .whitespacesAndNewlines), size: 24)
                Text(verbatim: item.title)
                    .suiFont(.medium, size: .md, lineHeight: .md)
                    .foregroundColor(SUIColor.Content.neutral_strong.color)
                    .frame(maxWidth: .infinity, alignment: .leading)
                Image(trailing).renderingMode(.template)
                    .foregroundColor(SUIColor.Content.neutral_medium.color)
            }
            .frame(minHeight: 48)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }

    private func titled<Content: View>(_ title: String?, @ViewBuilder content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: config.sectionTitleSpacing ?? SUISpacing.x8.value) {
            if let title = title?.trimmingCharacters(in: .whitespacesAndNewlines), !title.isEmpty {
                Text(verbatim: title)
                    .suiTextStyle(config.sectionTitleTextStyle ?? .bodyDefaultMedium)
                    .foregroundColor(SUIColor.Content.neutral_medium.color)
            }
            content()
        }
    }

    private func fire(_ event: SUIMenuEvent) {
        onAction(event)
        if config.dismissesOnAction { onDismiss() }
    }
}

struct SUIContextualMenu_Previews: PreviewProvider {
    static var previews: some View {
        SUIContextualMenu(config: SUIMenuConfig(sections: [
            .selection(title: "Sắp xếp", items: [
                .init(title: "Mới nhất", icon: ""), .init(title: "Cũ nhất", icon: "")
            ], selectedIndex: 0),
            .navigation(title: nil, items: [.init(title: "Cài đặt", icon: "")])
        ]))
        .padding(16)
        .previewLayout(.sizeThatFits)
    }
}
