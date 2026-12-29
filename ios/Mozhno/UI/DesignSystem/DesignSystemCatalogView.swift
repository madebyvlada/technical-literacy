import SwiftUI

struct DesignSystemCatalogView: View {
    @State private var previewState: MozhnoLightState = .calm
    @State private var previewDraft = ""
    @State private var previewListening = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: MozhnoSpace.xl) {
                header

                // 1. Living Light
                section("ЖИВОЙ СВЕТ") {
                    VStack(spacing: MozhnoSpace.sm) {
                        ZStack {
                            RoundedRectangle(cornerRadius: MozhnoRadius.card, style: .continuous)
                                .fill(MozhnoColor.canvas)
                            MozhnoLivingLight(state: previewState)
                                .clipShape(RoundedRectangle(cornerRadius: MozhnoRadius.card, style: .continuous))
                            VStack(spacing: MozhnoSpace.xs) {
                                MozhnoKeiAvatar(isListening: previewState == .listening, size: 58)
                                Text(previewState.title)
                                    .font(MozhnoFonts.displayGreeting(size: 28))
                                    .foregroundStyle(MozhnoColor.ink)
                            }
                        }
                        .frame(height: 168)
                        .overlay(
                            RoundedRectangle(cornerRadius: MozhnoRadius.card, style: .continuous)
                                .strokeBorder(MozhnoColor.borderSubtle, lineWidth: 1)
                        )

                        HStack(spacing: MozhnoSpace.xs) {
                            ForEach([MozhnoLightState.calm, .listening, .undone]) { state in
                                MozhnoButton(
                                    title: state.title,
                                    variant: previewState == state ? .filled : .outline,
                                    size: .sm,
                                    fullWidth: true
                                ) {
                                    previewState = state
                                }
                            }
                        }
                    }
                }

                // 2. Colors
                section("ЦВЕТА (ТОКЕНЫ)") {
                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible()), GridItem(.flexible())], spacing: MozhnoSpace.sm) {
                        swatch("Canvas", MozhnoColor.canvas, bordered: true)
                        swatch("Ink", MozhnoColor.ink)
                        swatch("Secondary", MozhnoColor.inkSecondary)
                        swatch("Lime", MozhnoColor.accentLime)
                        swatch("Positive", MozhnoColor.positive)
                        swatch("Warning", MozhnoColor.warning)
                    }
                }

                // 3. Typography
                section("ТИПОГРАФИКА") {
                    VStack(alignment: .leading, spacing: MozhnoSpace.sm) {
                        VStack(alignment: .leading, spacing: MozhnoSpace.xxs) {
                            Text("Доброе утро, Аня")
                                .font(MozhnoFonts.displayGreeting(size: 34))
                                .foregroundStyle(MozhnoColor.ink)
                            Text("Noto Serif Display Condensed · заголовки")
                                .font(MozhnoFonts.cardMeta)
                                .foregroundStyle(MozhnoColor.inkSecondary)
                        }

                        Divider()

                        VStack(alignment: .leading, spacing: MozhnoSpace.xxs) {
                            Text("18 000 ₽")
                                .font(MozhnoFonts.amount)
                                .foregroundStyle(MozhnoColor.ink)
                            Text("SF Pro · суммы с ровными цифрами")
                                .font(MozhnoFonts.cardMeta)
                                .foregroundStyle(MozhnoColor.inkSecondary)
                        }
                    }
                    .padding(MozhnoSpace.md)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .cardContainer()
                }

                // 4. Buttons
                section("КНОПКИ (APPETITE CAPSULES)") {
                    VStack(alignment: .leading, spacing: MozhnoSpace.sm) {
                        MozhnoButton(title: "Подтвердить (lg · 56)", variant: .filled, size: .lg, fullWidth: true) {}
                        HStack(spacing: MozhnoSpace.xs) {
                            MozhnoButton(title: "Filled (md)", variant: .filled, size: .md, fullWidth: true) {}
                            MozhnoButton(title: "Outline (md)", variant: .outline, size: .md, fullWidth: true) {}
                        }
                        HStack(spacing: MozhnoSpace.xs) {
                            MozhnoButton(title: "Отменить", variant: .outline, size: .sm) {}
                            MozhnoButton(title: "Вернуть", variant: .lime, size: .sm) {}
                            MozhnoButton(title: "Позже", variant: .ghost, size: .sm) {}
                        }
                    }
                }

                // 5. Components
                section("КОМПОНЕНТЫ") {
                    VStack(spacing: MozhnoSpace.sm) {
                        MozhnoDailyCapsule(amountText: "~1 200 ₽") {}

                        MozhnoActionCard(
                            title: "Аренда 25 000 ₽ под 13%",
                            meta: "До 1 ноября · +134 ₽",
                            actionTitle: "Отменить",
                            actionVariant: .outline
                        ) {}

                        MozhnoComposerBar(
                            prompts: ["Можно кроссовки за 5 000 ₽?", "Хватит до зарплаты?"],
                            draft: $previewDraft,
                            isListening: previewListening,
                            sendIdentifier: "dsPreviewSend",
                            onMicToggle: { previewListening.toggle() },
                            onSubmit: {}
                        )

                        VStack(spacing: MozhnoSpace.sm) {
                            MozhnoPocketRow(title: "Свободно", amount: Money(kopecks: 1_800_000))
                            Divider()
                            MozhnoPocketRow(title: "Отпуск", amount: Money(kopecks: 600_000))
                        }
                        .padding(MozhnoSpace.md)
                        .cardContainer()
                    }
                }

                // 6. Spacing & Radii
                section("ОТСТУПЫ И СКРУГЛЕНИЯ") {
                    Text("Шаги: 4 / 8 / 12 / 16 / 20 / 24 pt · Карточка: 22 pt · Кнопки, капсулы и поле: full.")
                        .font(MozhnoFonts.cardMeta)
                        .foregroundStyle(MozhnoColor.inkSecondary)
                }
            }
            .padding(.horizontal, MozhnoSpace.sm)
            .padding(.top, MozhnoSpace.md)
            .padding(.bottom, MozhnoSpace.xl)
        }
        .background(MozhnoColor.surfaceSubtle)
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: MozhnoSpace.xxs) {
            Text("Дизайн-система")
                .font(MozhnoFonts.displayGreeting(size: 32))
                .foregroundStyle(MozhnoColor.ink)
            Text("Единые токены, шрифт, живой свет и переиспользуемые компоненты для всего приложения.")
                .font(MozhnoFonts.cardMeta)
                .foregroundStyle(MozhnoColor.inkSecondary)
        }
        .padding(.horizontal, MozhnoSpace.xxs)
    }

    private func section<Content: View>(_ title: String, @ViewBuilder content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: MozhnoSpace.xs) {
            Text(title)
                .font(MozhnoFonts.sectionTitle)
                .tracking(0.6)
                .foregroundStyle(MozhnoColor.inkSecondary)
                .padding(.horizontal, MozhnoSpace.xxs)
            content()
        }
    }

    private func swatch(_ name: String, _ color: Color, bordered: Bool = false) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .fill(color)
                .frame(height: 44)
                .overlay(
                    RoundedRectangle(cornerRadius: 14, style: .continuous)
                        .strokeBorder(bordered ? MozhnoColor.borderControl : Color.clear, lineWidth: 1)
                )
            Text(name)
                .font(MozhnoFonts.cardMeta)
                .foregroundStyle(MozhnoColor.ink)
        }
    }
}

private extension View {
    func cardContainer() -> some View {
        self
            .background(RoundedRectangle(cornerRadius: MozhnoRadius.card, style: .continuous).fill(MozhnoColor.surface))
            .overlay(
                RoundedRectangle(cornerRadius: MozhnoRadius.card, style: .continuous)
                    .strokeBorder(MozhnoColor.borderSubtle, lineWidth: 1)
            )
            .mozhnoCleanShadow()
    }
}
