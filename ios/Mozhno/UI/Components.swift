import SwiftUI

// Compatibility bridge so PurchaseFlow shares the exact same Design System tokens & capsules.
enum Theme {
    static let spacing: CGFloat = MozhnoSpace.sm
    static let heading = MozhnoFonts.cardTitle
    static let amount = MozhnoFonts.amount
    static let accent = MozhnoColor.ink
}

func money(_ amount: Money) -> String {
    let fraction = amount.kopecks % 100
    let whole = (amount.kopecks / 100).formatted(.number.locale(Locale(identifier: "ru_RU")))
    let suffix = fraction == 0 ? "" : String(format: ",%02lld", fraction)
    return whole + suffix + " ₽"
}

struct BalanceRow: View {
    let title: String
    let amount: Money
    var debit = false

    var body: some View {
        MozhnoPocketRow(title: title, amount: amount, debit: debit)
    }
}

struct PrimaryAction: View {
    let title: String
    let identifier: String
    let action: () -> Void

    var body: some View {
        MozhnoButton(
            title: title,
            variant: .filled,
            size: .lg,
            fullWidth: true,
            identifier: identifier,
            action: action
        )
        .listRowBackground(Color.clear)
        .listRowInsets(EdgeInsets(top: MozhnoSpace.xs, leading: 0, bottom: MozhnoSpace.xs, trailing: 0))
    }
}
