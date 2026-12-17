import SwiftUI

/// Token màu V5 cho SwiftUIPort, giá trị lấy từ bảng màu thiết kế. Không dùng UIColor/UIKit.
extension Color {
    /// `#RRGGBB`, `#RRGGBBAA` hoặc `0x...`.
    init(hex: String) {
        var value = hex.replacingOccurrences(of: "#", with: "")
            .replacingOccurrences(of: "0x", with: "").replacingOccurrences(of: "0X", with: "")
        var alpha = 1.0
        if value.count == 8 {
            alpha = Double(Int(value.suffix(2), radix: 16) ?? 255) / 255
            value = String(value.prefix(6))
        }
        let rgb = UInt64(value, radix: 16) ?? 0
        self.init(.sRGB,
                  red: Double((rgb & 0xFF0000) >> 16) / 255,
                  green: Double((rgb & 0x00FF00) >> 8) / 255,
                  blue: Double(rgb & 0x0000FF) / 255,
                  opacity: alpha)
    }
}

enum SUIColor {
    enum Brand {
        static let s50  = Color(hex: "#F5F8FF")
        static let s100 = Color(hex: "#EAF1FF")
        static let s200 = Color(hex: "#ACC9FF")
        static let s300 = Color(hex: "#83AFFF")
        static let s400 = Color(hex: "#4788FF")
        static let s500 = Color(hex: "#3079FF")
        static let s600 = Color(hex: "#2661CC")
        static let s700 = Color(hex: "#2255B3")
        static let s800 = Color(hex: "#183D80")
        static let s900 = Color(hex: "#133066")
    }
    enum Gray {
        static let s50  = Color(hex: "#F4F4F4")
        static let s100 = Color(hex: "#EDEDED")
        static let s200 = Color(hex: "#E0E0E0")
        static let s300 = Color(hex: "#D6D9DB")
        static let s400 = Color(hex: "#C2C6C9")
        static let s500 = Color(hex: "#9AA0A5")
        static let s600 = Color(hex: "#858C93")
        static let s700 = Color(hex: "#717981")
        static let s800 = Color(hex: "#5D666F")
        static let s900 = Color(hex: "#34404B")
    }
    enum Cyan {
        static let s50  = Color(hex: "#F0FAFF")
        static let s100 = Color(hex: "#DCF3FF")
        static let s200 = Color(hex: "#B9E8FF")
        static let s300 = Color(hex: "#95DCFF")
        static let s400 = Color(hex: "#72D1FF")
        static let s500 = Color(hex: "#4FC5FF")
        static let s600 = Color(hex: "#3F9ECC")
        static let s700 = Color(hex: "#2F7699")
        static let s800 = Color(hex: "#204F66")
        static let s900 = Color(hex: "#102733")
    }
    enum BlueSky {
        static let s50  = Color(hex: "#EEF7FF")
        static let s100 = Color(hex: "#DAECFF")
        static let s200 = Color(hex: "#BDDEFF")
        static let s300 = Color(hex: "#90CAFF")
        static let s400 = Color(hex: "#5CACFF")
        static let s500 = Color(hex: "#358AFC")
        static let s600 = Color(hex: "#1F6AF1")
        static let s700 = Color(hex: "#1754DE")
        static let s800 = Color(hex: "#1A3D8E")
        static let s900 = Color(hex: "#152756")
    }
    enum Sunset {
        static let s50  = Color(hex: "#FEF3EE")
        static let s100 = Color(hex: "#FEE3D6")
        static let s200 = Color(hex: "#FBC4AD")
        static let s300 = Color(hex: "#F89B79")
        static let s400 = Color(hex: "#F56F4C")
        static let s500 = Color(hex: "#F1411E")
        static let s600 = Color(hex: "#E22814")
        static let s700 = Color(hex: "#BC1A12")
        static let s800 = Color(hex: "#951817")
        static let s900 = Color(hex: "#41090A")
    }
    enum Warm {
        static let s50  = Color(hex: "#FFF7F2")
        static let s100 = Color(hex: "#F4E9E0")
        static let s200 = Color(hex: "#E8D1C0")
        static let s300 = Color(hex: "#D9B298")
        static let s400 = Color(hex: "#C98D6E")
        static let s500 = Color(hex: "#BD7252")
        static let s600 = Color(hex: "#B05F46")
        static let s700 = Color(hex: "#924B3C")
        static let s800 = Color(hex: "#763F36")
        static let s900 = Color(hex: "#331A17")
    }
    enum Green {
        static let s50  = Color(hex: "#ECFDF5")
        static let s100 = Color(hex: "#D5FCE9")
        static let s200 = Color(hex: "#A8F0CC")
        static let s300 = Color(hex: "#81F1B9")
        static let s400 = Color(hex: "#60E4A2")
        static let s500 = Color(hex: "#33CC80")
        static let s600 = Color(hex: "#23B56C")
        static let s700 = Color(hex: "#189758")
        static let s800 = Color(hex: "#0F7A45")
        static let s900 = Color(hex: "#096537")
    }
    enum Yellow {
        static let s50  = Color(hex: "#FFF8EB")
        static let s100 = Color(hex: "#FFF2D7")
        static let s200 = Color(hex: "#FFE4AF")
        static let s300 = Color(hex: "#FFD787")
        static let s400 = Color(hex: "#FFCD69")
        static let s500 = Color(hex: "#FFBE40")
        static let s600 = Color(hex: "#DB9F28")
        static let s700 = Color(hex: "#B7831C")
        static let s800 = Color(hex: "#936811")
        static let s900 = Color(hex: "#7A550A")
    }
    enum Red {
        static let s50  = Color(hex: "#FEF3F2")
        static let s100 = Color(hex: "#FFDAD7")
        static let s200 = Color(hex: "#FFB6AF")
        static let s300 = Color(hex: "#FF9187")
        static let s400 = Color(hex: "#FF7669")
        static let s500 = Color(hex: "#FF5040")
        static let s600 = Color(hex: "#DB3728")
        static let s700 = Color(hex: "#B7291C")
        static let s800 = Color(hex: "#80180F")
        static let s900 = Color(hex: "#4B0C06")
    }
    enum Content {
        case neutral_strong
        case neutral_medium
        case neutral_light
        case neutral_white
        case neutral_disabled
        case neutral_placeholder
        case brand_default
        case brand_high_contrast
        case danger_default
        case danger_high_contrast
        case warning_default
        case warning_high_contrast
        case success_default
        case success_high_contrast
        var color: Color {
            switch self {
            case .neutral_strong: return Gray.s900
            case .neutral_medium: return Gray.s700
            case .neutral_light: return Gray.s500
            case .neutral_white: return .white
            case .neutral_disabled: return Gray.s500
            case .neutral_placeholder: return Gray.s400
            case .brand_default: return Brand.s500
            case .brand_high_contrast: return Brand.s800
            case .danger_default: return Red.s500
            case .danger_high_contrast: return Red.s800
            case .warning_default: return Yellow.s500
            case .warning_high_contrast: return Yellow.s800
            case .success_default: return Green.s500
            case .success_high_contrast: return Green.s800
            }
        }
    }
    enum Border {
        case neutral_strong
        case neutral_medium
        case neutral_light
        case neutral_white
        case brand_default
        case brand_light
        case danger_default
        case danger_light
        case warning_default
        case warning_light
        case success_default
        case success_light
        var color: Color {
            switch self {
            case .neutral_strong: return Gray.s500
            case .neutral_medium: return Gray.s200
            case .neutral_light: return Gray.s100
            case .neutral_white: return Color.white
            case .brand_default: return Brand.s500
            case .brand_light: return Brand.s200
            case .danger_default: return Red.s500
            case .danger_light: return Red.s200
            case .warning_default: return Yellow.s500
            case .warning_light: return Yellow.s200
            case .success_default: return Green.s500
            case .success_light: return Green.s200
            }
        }
    }
    enum Background {
        case neutral_contrast
        case neutral_white
        case neutral_strong
        case neutral_medium
        case neutral_light
        case neutral_disabled
        case brand_strong
        case brand_medium
        case brand_light
        case danger_strong
        case danger_medium
        case danger_light
        case warning_strong
        case warning_medium
        case warning_light
        case package_feed
        case package_feed_title
        case success_strong
        case success_medium
        case success_light
        var color: Color {
            switch self {
            case .neutral_contrast: return Gray.s900
            case .neutral_white: return .white
            case .neutral_strong: return Gray.s200
            case .neutral_medium: return Gray.s100
            case .neutral_light: return Gray.s50
            case .neutral_disabled: return Gray.s200
            case .brand_strong: return Brand.s500
            case .brand_medium: return Brand.s100
            case .brand_light: return Brand.s50
            case .danger_strong: return Red.s500
            case .danger_medium: return Red.s100
            case .danger_light: return Red.s50
            case .warning_strong: return Yellow.s500
            case .warning_medium: return Yellow.s100
            case .warning_light: return Yellow.s50
            case .package_feed: return Color(hex: "#FDF1C3")
            case .package_feed_title: return Color(hex: "#FCD994")
            case .success_strong: return Green.s500
            case .success_medium: return Green.s100
            case .success_light: return Green.s50
            }
        }
    }
}

