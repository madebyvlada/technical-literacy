import CoreText
import SwiftUI

// MARK: - Colors

enum MozhnoColor {
    // Pure surfaces (no muddy beige/grey fills)
    static let canvas = Color.white
    static let surface = Color.white
    static let surfaceSubtle = Color(hex: 0xF5F7F6)

    // Ink hierarchy
    static let ink = Color(hex: 0x121413)
    static let inkSecondary = Color(hex: 0x666C69)
    static let inkTertiary = Color(hex: 0x989F9B)

    // Crisp hairline borders
    static let borderSubtle = ink.opacity(0.10)
    static let borderControl = ink.opacity(0.15)
    static let borderFocused = ink.opacity(0.34)
    static let divider = ink.opacity(0.07)

    // Brand & semantic accents
    static let accentLime = Color(hex: 0xDFF48B)
    static let positive = Color(hex: 0x177A52)
    static let warning = Color(hex: 0xB85A18)

    // Living light palettes (matching /concepts/home)
    struct LightPalette {
        let a: Color
        let b: Color
        let c: Color
        let d: Color
        let baseOpacity: Double
    }

    static let lightCalm = LightPalette(
        a: Color(hex: 0xB6DFFF),
        b: Color(hex: 0xDCF584),
        c: Color(hex: 0xBEF2DE),
        d: Color(hex: 0xD6ECFF),
        baseOpacity: 0.72
    )

    static let lightListening = LightPalette(
        a: Color(hex: 0x78C5FF),
        b: Color(hex: 0xC5F050),
        c: Color(hex: 0x7DE8C6),
        d: Color(hex: 0x9FD8FF),
        baseOpacity: 0.92
    )

    static let lightUndone = LightPalette(
        a: Color(hex: 0xFFC599),
        b: Color(hex: 0xFFE796),
        c: Color(hex: 0xC3EEDD),
        d: Color(hex: 0xFFDAB8),
        baseOpacity: 0.86
    )

    static let lightTyping = LightPalette(
        a: Color(hex: 0xB6DFFF),
        b: Color(hex: 0xCEF368),
        c: Color(hex: 0xBEF2DE),
        d: Color(hex: 0xD6ECFF),
        baseOpacity: 0.82
    )
}

extension Color {
    init(hex: UInt32, opacity: Double = 1.0) {
        let r = Double((hex >> 16) & 0xFF) / 255.0
        let g = Double((hex >> 8) & 0xFF) / 255.0
        let b = Double(hex & 0xFF) / 255.0
        self.init(.sRGB, red: r, green: g, blue: b, opacity: opacity)
    }
}

// MARK: - Typography

enum MozhnoFonts {
    private static let fileName = "NotoSerifDisplay_Condensed-Regular"
    private static let fallbackPostScriptName = "NotoSerifDisplayCondensed-Regular"
    @MainActor private static var registeredPostScriptName: String?

    @MainActor
    static func register() {
        guard registeredPostScriptName == nil else { return }

        let url =
            Bundle.main.url(forResource: fileName, withExtension: "ttf", subdirectory: "Fonts")
            ?? Bundle.main.url(forResource: fileName, withExtension: "ttf")

        guard let url else { return }

        var error: Unmanaged<CFError>?
        CTFontManagerRegisterFontsForURL(url as CFURL, .process, &error)

        if let descriptors = CTFontManagerCreateFontDescriptorsFromURL(url as CFURL) as? [CTFontDescriptor],
           let first = descriptors.first,
           let name = CTFontDescriptorCopyAttribute(first, kCTFontNameAttribute) as? String {
            registeredPostScriptName = name
        } else {
            registeredPostScriptName = fallbackPostScriptName
        }
    }

    @MainActor
    static func displayGreeting(size: CGFloat = 38) -> Font {
        register()
        if let name = registeredPostScriptName {
            return .custom(name, size: size, relativeTo: .largeTitle)
        }
        return .system(size: size, weight: .regular, design: .serif)
    }

    static let title = Font.system(.title2, design: .default).weight(.bold)
    static let sectionTitle = Font.system(size: 12, weight: .semibold).monospacedDigit()
    static let cardTitle = Font.system(.subheadline, design: .default).weight(.semibold)
    static let cardMeta = Font.system(.footnote, design: .default).weight(.medium)
    static let body = Font.system(.subheadline, design: .default)
    static let pillLabel = Font.system(.footnote, design: .default).weight(.medium)
    static let pillAmount = Font.system(.footnote, design: .default).weight(.semibold).monospacedDigit()
    static let amount = Font.system(.title2, design: .default).weight(.semibold).monospacedDigit()
    static let buttonSm = Font.system(.footnote, design: .default).weight(.semibold)
    static let buttonMd = Font.system(.subheadline, design: .default).weight(.semibold)
    static let buttonLg = Font.system(.body, design: .default).weight(.semibold)
    static let tabLabel = Font.system(size: 11, weight: .medium)
}

// MARK: - Spacing, Radii & Sizes

enum MozhnoSpace {
    static let xxs: CGFloat = 4
    static let xs: CGFloat = 8
    static let sm: CGFloat = 12
    static let md: CGFloat = 16
    static let lg: CGFloat = 20
    static let xl: CGFloat = 24
}

enum MozhnoRadius {
    static let card: CGFloat = 22
    static let sheet: CGFloat = 28
    static let pill: CGFloat = 999
}

enum MozhnoSize {
    static let buttonSm: CGFloat = 36
    static let buttonMd: CGFloat = 46
    static let buttonLg: CGFloat = 56
    static let topPill: CGFloat = 40
    static let composer: CGFloat = 56
    static let sendCircle: CGFloat = 40
    static let micCircle: CGFloat = 38
    static let touchMin: CGFloat = 44
    static let keiAvatar: CGFloat = 82
    static let tabBarHeight: CGFloat = 56
}

// MARK: - Surface Elevation

private struct MozhnoCleanShadowModifier: ViewModifier {
    func body(content: Content) -> some View {
        content
            .shadow(color: MozhnoColor.ink.opacity(0.03), radius: 2, x: 0, y: 1)
            .shadow(color: MozhnoColor.ink.opacity(0.08), radius: 14, x: 0, y: 8)
    }
}

extension View {
    func mozhnoCleanShadow() -> some View {
        modifier(MozhnoCleanShadowModifier())
    }
}
