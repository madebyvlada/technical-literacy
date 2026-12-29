import SwiftUI

struct HomeView: View {
    let store: Store
    @State private var selectedTab: MozhnoTab = .kei
    @State private var question: Question?
    @State private var pendingReversal: Purchase?
    @State private var reversalFailed = false

    // Home chat-first interactive states
    @State private var draftText = ""
    @State private var isListening = false
    @State private var demoUndone = false

    private let rotatingPrompts = [
        "Можно кроссовки за 5 000 ₽?",
        "Хватит до зарплаты?",
        "Отложим на отпуск?",
        "Спроси Кэи…"
    ]

    private var lightState: MozhnoLightState {
        if isListening { return .listening }
        if !draftText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty { return .typing }
        if demoUndone { return .undone }
        return .calm
    }

    var body: some View {
        VStack(spacing: 0) {
            Group {
                switch selectedTab {
                case .kei:
                    keiTabContent
                case .accounts:
                    accountsTabContent
                case .history:
                    historyTabContent
                case .more:
                    DesignSystemCatalogView()
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)

            MozhnoTabBar(selection: $selectedTab)
        }
        .background(MozhnoColor.canvas.ignoresSafeArea())
        .tint(MozhnoColor.ink)
        .alert("Вернуть деньги?", isPresented: Binding(
            get: { pendingReversal != nil },
            set: { if !$0 { pendingReversal = nil } }
        ), presenting: pendingReversal) { purchase in
            Button("Вернуть " + money(purchase.amount)) {
                do { try store.reverse(purchase.id) }
                catch { reversalFailed = true }
            }
            .accessibilityIdentifier("confirmReverse")
            Button("Оставить покупку", role: .cancel) {}
                .accessibilityIdentifier("cancelReverse")
        } message: { purchase in
            if let source = store.wallet?.pockets.first(where: { $0.id == purchase.source }) {
                Text("Сумма вернётся в «" + source.title + "». Покупка останется в истории.")
            }
        }
        .alert("Возврат не сохранён", isPresented: $reversalFailed) {
            Button("Закрыть", role: .cancel) {}
        } message: {
            Text("Остатки не изменились. Откройте приложение заново и проверьте баланс.")
        }
        .task { await store.load() }
        .sheet(item: $question, onDismiss: store.cancel) { draft in
            PurchaseFlow(store: store, question: draft)
                .presentationDragIndicator(.visible)
        }
    }

    // MARK: - Tab 1: Кэи (Approved Chat-First Home)

    @ViewBuilder
    private var keiTabContent: some View {
        if let wallet = store.wallet {
            ZStack(alignment: .top) {
                MozhnoColor.canvas.ignoresSafeArea()
                MozhnoLivingLight(state: lightState, isPaused: question != nil)

                VStack(spacing: 0) {
                    // Scrollable upper stage: top daily capsule + Kei + Noto greeting
                    GeometryReader { geo in
                        ScrollView(showsIndicators: false) {
                            VStack(spacing: 0) {
                                // Level 1 — Daily capsule (clean, no "15 дн.")
                                MozhnoDailyCapsule(amountText: dailyBudgetLabel(wallet)) {
                                    selectedTab = .accounts
                                }
                                .padding(.top, 10)
                                .padding(.horizontal, MozhnoSpace.md)

                                Spacer(minLength: MozhnoSpace.xl)

                                // Level 2 — Kei placeholder + Noto Serif Display greeting + 8pt subtitle gap
                                VStack(spacing: 18) {
                                    MozhnoKeiAvatar(isListening: isListening)

                                    VStack(spacing: MozhnoSpace.xs) {
                                        Text(isListening ? "Слушаю тебя" : "Доброе утро, Аня")
                                            .font(MozhnoFonts.displayGreeting(size: 38))
                                            .foregroundStyle(MozhnoColor.ink)
                                            .multilineTextAlignment(.center)
                                            .lineSpacing(2)

                                        Text(isListening ? "Скажи, что хочешь купить или проверить" : "Аренда и отпуск на месте")
                                            .font(MozhnoFonts.body)
                                            .foregroundStyle(MozhnoColor.inkSecondary)
                                            .multilineTextAlignment(.center)
                                    }
                                }
                                .padding(.horizontal, 22)

                                Spacer(minLength: MozhnoSpace.xl)
                            }
                            .frame(minHeight: geo.size.height)
                            .frame(maxWidth: .infinity)
                        }
                    }

                    // Level 3 — Bottom dock: wide 12pt margins, single action card + capsule composer
                    VStack(spacing: MozhnoSpace.sm) {
                        homeEventCard(wallet)

                        MozhnoComposerBar(
                            prompts: rotatingPrompts,
                            draft: $draftText,
                            isListening: isListening,
                            sendIdentifier: "ask",
                            onMicToggle: {
                                withAnimation(.easeInOut(duration: 0.25)) {
                                    isListening.toggle()
                                }
                            },
                            onSubmit: openPurchaseSheet
                        )
                    }
                    .padding(.horizontal, MozhnoSpace.sm)
                    .padding(.bottom, MozhnoSpace.md)
                }
            }
        } else if store.loadFailed {
            ContentUnavailableView {
                Label("Не удалось открыть кармашки", systemImage: "exclamationmark.triangle")
            } description: {
                Text("Проверьте доступ к локальным данным приложения.")
            } actions: {
                MozhnoButton(title: "Повторить", variant: .filled, size: .md) {
                    Task { await store.load() }
                }
            }
        } else {
            ZStack {
                MozhnoColor.canvas.ignoresSafeArea()
                ProgressView("Загружаем кармашки")
            }
        }
    }

    @ViewBuilder
    private func homeEventCard(_ wallet: Wallet) -> some View {
        if let last = wallet.history.last,
           let source = wallet.pockets.first(where: { $0.id == last.source }) {
            let isReversed = wallet.reversedIDs.contains(last.id)
            MozhnoActionCard(
                title: source.title + " · −" + money(last.amount),
                meta: isReversed ? ("Возвращено · " + money(last.amount)) : "Последняя тестовая покупка",
                actionTitle: isReversed ? nil : "Вернуть",
                actionVariant: .outline,
                cardIdentifier: "receipt",
                metaIdentifier: isReversed ? "reversed" : nil,
                actionIdentifier: isReversed ? nil : "reverse",
                onAction: isReversed ? nil : { pendingReversal = last }
            )
        } else {
            MozhnoActionCard(
                title: demoUndone ? "Вернула 25 000 ₽ на счёт" : "Аренда 25 000 ₽ под 13%",
                meta: demoUndone ? "Перевод отменён" : "До 1 ноября · +134 ₽",
                actionTitle: demoUndone ? "Вернуть" : "Отменить",
                actionVariant: demoUndone ? .lime : .outline,
                onAction: {
                    isListening = false
                    demoUndone.toggle()
                }
            )
        }
    }

    private func dailyBudgetLabel(_ wallet: Wallet) -> String {
        guard let free = wallet.balance(.free) else { return "~1 200 ₽" }
        let dailyKopecks = max(0, free.kopecks / 15)
        let roundedRubles = ((dailyKopecks + 5000) / 10000) * 100
        return "~" + money(Money(kopecks: roundedRubles * 100))
    }

    private func openPurchaseSheet() {
        isListening = false
        var draft = store.begin()
        let cleaned = draftText.trimmingCharacters(in: .whitespacesAndNewlines)
        if !cleaned.isEmpty, (try? Money.parse(cleaned)) != nil {
            draft.input = cleaned
        }
        draftText = ""
        question = draft
    }

    // MARK: - Tab 2: Счета (Real Pockets & Balances)

    private var accountsTabContent: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: MozhnoSpace.lg) {
                    if let wallet = store.wallet {
                        VStack(alignment: .leading, spacing: MozhnoSpace.xxs) {
                            Text("Счета")
                                .font(MozhnoFonts.displayGreeting(size: 34))
                                .foregroundStyle(MozhnoColor.ink)
                            Text("Свободные деньги и цели разделены.")
                                .font(MozhnoFonts.cardMeta)
                                .foregroundStyle(MozhnoColor.inkSecondary)
                        }
                        .padding(.horizontal, MozhnoSpace.xxs)

                        VStack(spacing: 0) {
                            ForEach(Array(wallet.pockets.enumerated()), id: \.element.id) { index, pocket in
                                if let balance = wallet.balance(pocket.id) {
                                    MozhnoPocketRow(title: pocket.title, amount: balance)
                                        .padding(.horizontal, MozhnoSpace.md)
                                        .padding(.vertical, 14)
                                        .accessibilityIdentifier("balance." + pocket.id.rawValue)
                                    if index < wallet.pockets.count - 1 {
                                        Divider().padding(.leading, MozhnoSpace.md)
                                    }
                                }
                            }
                        }
                        .background(RoundedRectangle(cornerRadius: MozhnoRadius.card, style: .continuous).fill(MozhnoColor.surface))
                        .overlay(
                            RoundedRectangle(cornerRadius: MozhnoRadius.card, style: .continuous)
                                .strokeBorder(MozhnoColor.borderSubtle, lineWidth: 1)
                        )
                        .mozhnoCleanShadow()

                        MozhnoButton(
                            title: "Можно купить?",
                            variant: .filled,
                            size: .lg,
                            fullWidth: true,
                            identifier: "accountsAsk"
                        ) {
                            selectedTab = .kei
                            openPurchaseSheet()
                        }

                        Text("Тестовые данные · без реальных платежей")
                            .font(MozhnoFonts.cardMeta)
                            .foregroundStyle(MozhnoColor.inkTertiary)
                            .frame(maxWidth: .infinity, alignment: .center)
                    } else {
                        ProgressView("Загружаем кармашки")
                            .frame(maxWidth: .infinity)
                            .padding(.top, MozhnoSpace.xl)
                    }
                }
                .padding(.horizontal, MozhnoSpace.sm)
                .padding(.top, MozhnoSpace.md)
                .padding(.bottom, MozhnoSpace.xl)
            }
            .background(MozhnoColor.surfaceSubtle)
        }
    }

    // MARK: - Tab 3: История (Real Synthetic Purchase Journal)

    private var historyTabContent: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: MozhnoSpace.lg) {
                    Text("История")
                        .font(MozhnoFonts.displayGreeting(size: 34))
                        .foregroundStyle(MozhnoColor.ink)
                        .padding(.horizontal, MozhnoSpace.xxs)

                    if let wallet = store.wallet, !wallet.history.isEmpty {
                        VStack(spacing: MozhnoSpace.sm) {
                            ForEach(wallet.history.reversed()) { purchase in
                                let sourceTitle = wallet.pockets.first(where: { $0.id == purchase.source })?.title ?? "Кармашек"
                                let isReversed = wallet.reversedIDs.contains(purchase.id)
                                MozhnoActionCard(
                                    title: sourceTitle + " · −" + money(purchase.amount),
                                    meta: isReversed ? "Возвращено в кармашек" : "Тестовое списание",
                                    actionTitle: isReversed ? nil : "Вернуть",
                                    actionVariant: .outline,
                                    onAction: isReversed ? nil : { pendingReversal = purchase }
                                )
                            }
                        }
                    } else {
                        VStack(spacing: MozhnoSpace.xs) {
                            Text("Пока пусто")
                                .font(MozhnoFonts.cardTitle)
                                .foregroundStyle(MozhnoColor.ink)
                            Text("Здесь появятся тестовые покупки и возвраты, когда подтвердишь первую покупку.")
                                .font(MozhnoFonts.cardMeta)
                                .foregroundStyle(MozhnoColor.inkSecondary)
                                .multilineTextAlignment(.center)
                        }
                        .padding(MozhnoSpace.xl)
                        .frame(maxWidth: .infinity)
                        .background(RoundedRectangle(cornerRadius: MozhnoRadius.card, style: .continuous).fill(MozhnoColor.surface))
                        .overlay(
                            RoundedRectangle(cornerRadius: MozhnoRadius.card, style: .continuous)
                                .strokeBorder(MozhnoColor.borderSubtle, lineWidth: 1)
                        )
                    }
                }
                .padding(.horizontal, MozhnoSpace.sm)
                .padding(.top, MozhnoSpace.md)
                .padding(.bottom, MozhnoSpace.xl)
            }
            .background(MozhnoColor.surfaceSubtle)
        }
    }
}
