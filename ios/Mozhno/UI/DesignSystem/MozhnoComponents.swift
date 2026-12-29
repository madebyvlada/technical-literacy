import SwiftUI

// MARK: - Appetite UI Capsule Button

enum MozhnoButtonVariant {
    case filled
    case outline
    case lime
    case ghost
}

enum MozhnoButtonSize {
    case sm
    case md
    case lg

    var height: CGFloat {
        switch self {
        case .sm: return MozhnoSize.buttonSm
        case .md: return MozhnoSize.buttonMd
        case .lg: return MozhnoSize.buttonLg
        }
    }

    var horizontalPadding: CGFloat {
        switch self {
        case .sm: return 15
        case .md: return 18
        case .lg: return 22
        }
    }

    var font: Font {
        switch self {
        case .sm: return MozhnoFonts.buttonSm
        case .md: return MozhnoFonts.buttonMd
        case .lg: return MozhnoFonts.buttonLg
        }
    }
}

struct MozhnoButton: View {
    let title: String
    var variant: MozhnoButtonVariant = .filled
    var size: MozhnoButtonSize = .md
    var fullWidth = false
    var identifier: String? = nil
    let action: () -> Void

    @Environment(\.isEnabled) private var isEnabled

    var body: some View {
        Button(action: action) {
            Text(title)
                .font(size.font)
                .lineLimit(1)
                .minimumScaleFactor(0.85)
                .padding(.horizontal, size.horizontalPadding)
                .frame(maxWidth: fullWidth ? .infinity : nil)
                .frame(minHeight: size.height)
                .foregroundStyle(foregroundColor)
                .background(backgroundShape)
                .overlay(borderOverlay)
                .contentShape(Capsule())
        }
        .buttonStyle(MozhnoPressScaleStyle())
        .opacity(isEnabled ? 1.0 : 0.42)
        .frame(minHeight: MozhnoSize.touchMin)
        .optionalIdentifier(identifier)
    }

    private var foregroundColor: Color {
        switch variant {
        case .filled: return .white
        case .outline, .lime, .ghost: return MozhnoColor.ink
        }
    }

    private var backgroundShape: some View {
        Capsule().fill(backgroundColor)
    }

    private var backgroundColor: Color {
        switch variant {
        case .filled: return MozhnoColor.ink
        case .outline: return MozhnoColor.surface
        case .lime: return MozhnoColor.accentLime
        case .ghost: return .clear
        }
    }

    @ViewBuilder
    private var borderOverlay: some View {
        if variant == .outline {
            Capsule().strokeBorder(MozhnoColor.borderControl, lineWidth: 1)
        }
    }
}

private struct MozhnoPressScaleStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.97 : 1.0)
            .animation(.easeOut(duration: 0.14), value: configuration.isPressed)
    }
}

// MARK: - Top Daily Capsule

struct MozhnoDailyCapsule: View {
    let amountText: String
    var identifier = "dailyCapsule"
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: MozhnoSpace.xs) {
                Text("Сегодня можно ")
                    .font(MozhnoFonts.pillLabel)
                    .foregroundStyle(MozhnoColor.inkSecondary)
                + Text(amountText)
                    .font(MozhnoFonts.pillAmount)
                    .foregroundStyle(MozhnoColor.ink)

                Image(systemName: "chevron.right")
                    .font(.system(size: 11, weight: .semibold))
                    .foregroundStyle(MozhnoColor.inkSecondary)
            }
            .lineLimit(1)
            .minimumScaleFactor(0.85)
            .padding(.leading, MozhnoSpace.md)
            .padding(.trailing, 14)
            .frame(minHeight: MozhnoSize.topPill)
            .background(Capsule().fill(MozhnoColor.surface))
            .overlay(Capsule().strokeBorder(MozhnoColor.ink.opacity(0.08), lineWidth: 1))
            .mozhnoCleanShadow()
        }
        .buttonStyle(MozhnoPressScaleStyle())
        .frame(minHeight: MozhnoSize.touchMin)
        .accessibilityElement(children: .combine)
        .accessibilityLabel("Сегодня можно \(amountText)")
        .accessibilityIdentifier(identifier)
    }
}

// MARK: - Kei Placeholder Avatar (swappable later once face references are chosen)

struct MozhnoKeiAvatar: View {
    let isListening: Bool
    var size: CGFloat = MozhnoSize.keiAvatar

    var body: some View {
        let scale = size / 84.0
        ZStack {
            Circle()
                .fill(MozhnoColor.accentLime)
                .frame(width: 76 * scale, height: 76 * scale)

            HStack(spacing: 11 * scale) {
                Capsule()
                    .fill(MozhnoColor.ink)
                    .frame(width: 8.5 * scale, height: (isListening ? 24 : 19) * scale)
                Capsule()
                    .fill(MozhnoColor.ink)
                    .frame(width: 8.5 * scale, height: (isListening ? 24 : 19) * scale)
            }
            .offset(y: (isListening ? -2 : -1.5) * scale)
        }
        .frame(width: size, height: size)
        .scaleEffect(isListening ? 1.06 : 1.0)
        .animation(.spring(response: 0.36, dampingFraction: 0.72), value: isListening)
        .accessibilityLabel("Кэи")
    }
}

// MARK: - Pure White Action Card

struct MozhnoActionCard: View {
    let title: String
    let meta: String
    var actionTitle: String? = nil
    var actionVariant: MozhnoButtonVariant = .outline
    var cardIdentifier: String? = nil
    var metaIdentifier: String? = nil
    var actionIdentifier: String? = nil
    var onAction: (() -> Void)? = nil

    var body: some View {
        ViewThatFits(in: .horizontal) {
            HStack(alignment: .center, spacing: 14) {
                copyBlock
                Spacer(minLength: MozhnoSpace.xs)
                actionButton
            }
            VStack(alignment: .leading, spacing: MozhnoSpace.sm) {
                copyBlock
                actionButton
            }
        }
        .padding(.vertical, 15)
        .padding(.leading, MozhnoSpace.md)
        .padding(.trailing, 14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: MozhnoRadius.card, style: .continuous).fill(MozhnoColor.surface))
        .overlay(
            RoundedRectangle(cornerRadius: MozhnoRadius.card, style: .continuous)
                .strokeBorder(MozhnoColor.borderSubtle, lineWidth: 1)
        )
        .mozhnoCleanShadow()
    }

    private var copyBlock: some View {
        VStack(alignment: .leading, spacing: MozhnoSpace.xxs) {
            Text(title)
                .font(MozhnoFonts.cardTitle)
                .foregroundStyle(MozhnoColor.ink)
                .monospacedDigit()
                .optionalIdentifier(cardIdentifier)
            Text(meta)
                .font(MozhnoFonts.cardMeta)
                .foregroundStyle(MozhnoColor.inkSecondary)
                .monospacedDigit()
                .optionalIdentifier(metaIdentifier)
        }
    }

    @ViewBuilder
    private var actionButton: some View {
        if let actionTitle, let onAction {
            MozhnoButton(
                title: actionTitle,
                variant: actionVariant,
                size: .sm,
                identifier: actionIdentifier,
                action: onAction
            )
        }
    }
}

// MARK: - Composer Bar with Rotating Prompts, Mic & Send

struct MozhnoComposerBar: View {
    let prompts: [String]
    @Binding var draft: String
    let isListening: Bool
    var sendIdentifier = "ask"
    let onMicToggle: () -> Void
    let onSubmit: () -> Void

    @State private var promptIndex = 0
    @State private var promptVisible = true
    @FocusState private var isFocused: Bool
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        HStack(spacing: 6) {
            ZStack(alignment: .leading) {
                if draft.isEmpty {
                    Text(isListening ? "Говори…" : prompts[promptIndex % max(1, prompts.count)])
                        .font(MozhnoFonts.body)
                        .foregroundStyle(MozhnoColor.inkSecondary)
                        .lineLimit(1)
                        .truncationMode(.tail)
                        .opacity(promptVisible || isListening ? 1.0 : 0.0)
                        .offset(y: promptVisible || isListening ? 0 : -4)
                        .allowsHitTesting(false)
                        .accessibilityHidden(true)
                }

                TextField("", text: $draft)
                    .font(MozhnoFonts.body)
                    .foregroundStyle(MozhnoColor.ink)
                    .submitLabel(.send)
                    .focused($isFocused)
                    .onSubmit(onSubmit)
                    .accessibilityLabel("Спроси Кэи")
                    .accessibilityIdentifier("composerInput")
            }
            .frame(maxWidth: .infinity, alignment: .leading)

            Button(action: {
                isFocused = false
                onMicToggle()
            }) {
                Image(systemName: "mic")
                    .font(.system(size: 17, weight: .medium))
                    .foregroundStyle(MozhnoColor.ink)
                    .frame(width: MozhnoSize.micCircle, height: MozhnoSize.micCircle)
                    .background(Circle().fill(isListening ? MozhnoColor.accentLime : Color.clear))
                    .contentShape(Circle())
            }
            .buttonStyle(MozhnoPressScaleStyle())
            .accessibilityLabel("Голосовой ввод")
            .accessibilityAddTraits(isListening ? .isSelected : [])
            .accessibilityIdentifier("mic")

            Button(action: {
                isFocused = false
                onSubmit()
            }) {
                Image(systemName: "arrow.up")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(.white)
                    .frame(width: MozhnoSize.sendCircle, height: MozhnoSize.sendCircle)
                    .background(Circle().fill(MozhnoColor.ink))
                    .contentShape(Circle())
            }
            .buttonStyle(MozhnoPressScaleStyle())
            .accessibilityLabel("Спросить Кэи")
            .accessibilityIdentifier(sendIdentifier)
        }
        .padding(.leading, 18)
        .padding(.trailing, MozhnoSpace.xs)
        .frame(minHeight: MozhnoSize.composer)
        .background(Capsule().fill(MozhnoColor.surface))
        .overlay(
            Capsule()
                .strokeBorder(
                    (isFocused || isListening) ? MozhnoColor.borderFocused : MozhnoColor.borderControl,
                    lineWidth: 1
                )
        )
        .mozhnoCleanShadow()
        .task(id: draft.isEmpty && !isListening && !reduceMotion) {
            guard draft.isEmpty, !isListening, !reduceMotion, prompts.count > 1 else {
                promptVisible = true
                return
            }
            while !Task.isCancelled {
                try? await Task.sleep(for: .milliseconds(3400))
                guard !Task.isCancelled else { break }
                withAnimation(.easeInOut(duration: 0.24)) {
                    promptVisible = false
                }
                try? await Task.sleep(for: .milliseconds(260))
                guard !Task.isCancelled else { break }
                promptIndex = (promptIndex + 1) % prompts.count
                withAnimation(.easeInOut(duration: 0.24)) {
                    promptVisible = true
                }
            }
        }
    }
}

// MARK: - Pocket Balance Row

struct MozhnoPocketRow: View {
    let title: String
    let amount: Money
    var debit = false

    private var formatted: String { (debit ? "−" : "") + money(amount) }

    var body: some View {
        ViewThatFits(in: .horizontal) {
            HStack(spacing: MozhnoSpace.sm) {
                Text(title)
                    .font(MozhnoFonts.body)
                    .foregroundStyle(MozhnoColor.ink)
                    .fixedSize()
                Spacer()
                Text(formatted)
                    .font(MozhnoFonts.body.weight(.semibold).monospacedDigit())
                    .foregroundStyle(debit ? MozhnoColor.inkSecondary : MozhnoColor.ink)
                    .fixedSize()
            }
            VStack(alignment: .leading, spacing: MozhnoSpace.xxs) {
                Text(title)
                    .font(MozhnoFonts.body)
                    .foregroundStyle(MozhnoColor.ink)
                Text(formatted)
                    .font(MozhnoFonts.body.weight(.semibold).monospacedDigit())
                    .foregroundStyle(debit ? MozhnoColor.inkSecondary : MozhnoColor.ink)
            }
        }
        .accessibilityElement(children: .combine)
    }
}

// MARK: - Clean Native-Style Bottom Tab Bar

enum MozhnoTab: String, CaseIterable, Identifiable {
    case kei
    case accounts
    case history
    case more

    var id: String { rawValue }

    var title: String {
        switch self {
        case .kei: return "Кэи"
        case .accounts: return "Счета"
        case .history: return "История"
        case .more: return "Ещё"
        }
    }

    var systemImage: String {
        switch self {
        case .kei: return "bubble.left"
        case .accounts: return "creditcard"
        case .history: return "clock"
        case .more: return "ellipsis"
        }
    }

    var activeSystemImage: String {
        switch self {
        case .kei: return "bubble.left.fill"
        case .accounts: return "creditcard.fill"
        case .history: return "clock.fill"
        case .more: return "ellipsis"
        }
    }
}

struct MozhnoTabBar: View {
    @Binding var selection: MozhnoTab

    var body: some View {
        VStack(spacing: 0) {
            Rectangle()
                .fill(MozhnoColor.divider)
                .frame(height: 1)

            HStack(spacing: 0) {
                ForEach(MozhnoTab.allCases) { tab in
                    let isActive = selection == tab
                    Button {
                        selection = tab
                    } label: {
                        VStack(spacing: 3) {
                            Image(systemName: isActive ? tab.activeSystemImage : tab.systemImage)
                                .font(.system(size: 19, weight: isActive ? .semibold : .regular))
                                .frame(height: 22)
                            Text(tab.title)
                                .font(isActive ? MozhnoFonts.tabLabel.weight(.semibold) : MozhnoFonts.tabLabel)
                                .lineLimit(1)
                        }
                        .foregroundStyle(isActive ? MozhnoColor.ink : MozhnoColor.inkTertiary)
                        .frame(maxWidth: .infinity, minHeight: 48)
                        .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel(tab.title)
                    .accessibilityAddTraits(isActive ? .isSelected : [])
                    .accessibilityIdentifier("tab." + tab.rawValue)
                }
            }
            .padding(.horizontal, 10)
            .padding(.top, 4)
            .frame(minHeight: MozhnoSize.tabBarHeight)
        }
        .background(MozhnoColor.canvas.ignoresSafeArea(edges: .bottom))
    }
}

private extension View {
    @ViewBuilder
    func optionalIdentifier(_ id: String?) -> some View {
        if let id, !id.isEmpty {
            self.accessibilityIdentifier(id)
        } else {
            self
        }
    }
}
