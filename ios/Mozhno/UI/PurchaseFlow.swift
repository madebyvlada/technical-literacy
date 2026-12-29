import SwiftUI

private enum Step: Hashable {
    case sources
    case review(Pocket.ID)
}

struct PurchaseFlow: View {
    let store: Store
    @State var question: Question
    @State private var path: [Step] = []
    @State private var saveFailed = false
    @FocusState private var editing: Bool
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack(path: $path) {
            Form {
                Section {
                    TextField("Сумма в рублях", text: $question.input)
                        .accessibilityIdentifier("amount")
                        .keyboardType(.decimalPad)
                        .focused($editing)
                        .font(Theme.amount)
                } header: {
                    Text("Кроссовки, ₽")
                } footer: {
                    if question.amount == nil {
                        Text("Введите сумму больше нуля, например 5000 или 4999,90.")
                    }
                }
                PrimaryAction(title: "Выбрать кармашек", identifier: "choose") {
                    editing = false
                    path.append(.sources)
                }
                .disabled(question.amount == nil)
            }
            .scrollDismissesKeyboard(.interactively)
            .navigationTitle("Можно купить?")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { cancelButton }
                if editing {
                    ToolbarItem(placement: .confirmationAction) {
                        Button("Готово") { editing = false }
                            .accessibilityIdentifier("doneEditing")
                    }
                }
            }
            .navigationDestination(for: Step.self) { step in
                if let wallet = store.wallet, let amount = question.amount {
                    Group {
                        switch step {
                        case .sources:
                            sources(wallet, amount)
                        case .review(let pocket):
                            review(wallet, pocket)
                        }
                    }
                    .navigationBarTitleDisplayMode(.inline)
                    .toolbar {
                        ToolbarItem(placement: .confirmationAction) { cancelButton }
                    }
                }
            }
        }
        .onChange(of: path) { _, steps in
            if case .review = steps.last { return }
            store.clearSelection()
        }
        .alert("Не удалось применить действие", isPresented: $saveFailed) {
            Button("Закрыть", role: .cancel) {}
        } message: {
            Text("Остатки не изменились. Повторите выбор или откройте приложение заново.")
        }
    }

    private var cancelButton: some View {
        Button("Отмена", role: .cancel) {
            store.cancel()
            dismiss()
        }
        .accessibilityIdentifier("cancel")
    }

    private func sources(_ wallet: Wallet, _ amount: Money) -> some View {
        List {
            Section {
                BalanceRow(title: "Кроссовки", amount: amount)
            } footer: {
                Text("Кэи проверит, хватит ли денег в выбранном кармашке.")
            }
            Section("Из какого кармашка?") {
                ForEach(wallet.pockets) { pocket in
                    if let balance = wallet.balance(pocket.id) {
                        Button {
                            do {
                                try store.select(question.purchase(from: pocket.id))
                                path.append(.review(pocket.id))
                            } catch { saveFailed = true }
                        } label: {
                            BalanceRow(title: pocket.title, amount: balance)
                                .frame(minHeight: 44).contentShape(Rectangle())
                        }
                        .accessibilityIdentifier("source." + pocket.id.rawValue)
                    }
                }
            }
        }
        .navigationTitle("Кармашки")
    }

    @ViewBuilder
    private func review(_ wallet: Wallet, _ id: Pocket.ID) -> some View {
        if let quote = store.selection, quote.purchase.source == id,
           let pocket = wallet.pockets.first(where: { $0.id == id }) {
            List {
                Section("Кэи") {
                    Group {
                        switch quote.outcome {
                        case .remaining: Text("Да, на кроссовки хватит.")
                        case .shortfall: Text("В этом кармашке не хватает денег.")
                        }
                    }
                    .font(Theme.heading)
                    .accessibilityIdentifier("answer")
                    BalanceRow(title: pocket.title, amount: quote.before)
                    BalanceRow(title: "Кроссовки", amount: quote.purchase.amount, debit: true)
                    switch quote.outcome {
                    case .remaining(let amount):
                        BalanceRow(title: "Останется", amount: amount)
                            .accessibilityIdentifier("remaining")
                    case .shortfall(let amount):
                        BalanceRow(title: "Не хватает", amount: amount)
                            .accessibilityIdentifier("shortfall")
                    }
                }
                Button("Сменить кармашек") { path.removeLast() }
                    .accessibilityIdentifier("change")
                if case .remaining = quote.outcome {
                    Section {
                        PrimaryAction(title: "Подтвердить", identifier: "confirm") {
                            do {
                                if try store.confirm(quote.purchase) { dismiss() }
                            } catch { saveFailed = true }
                        }
                    } footer: {
                        Text("Изменится только тестовый баланс.")
                    }
                }
            }
            .navigationTitle("Можно купить?")
        }
    }
}
