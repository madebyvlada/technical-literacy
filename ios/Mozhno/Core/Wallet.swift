import Foundation

struct Pocket: Codable, Equatable, Identifiable {
    struct ID: RawRepresentable, Codable, Hashable {
        let rawValue: String
        static let personal = ID(rawValue: "personal")
        static let free = ID(rawValue: "free")
        static let vacation = ID(rawValue: "vacation")
    }

    let id: ID
    let title: String
    let opening: Money

    // Frozen opening balances for the original demo and migration of v1 files.
    static let original = [
        Pocket(id: .personal, title: "На себя", opening: Money(kopecks: 200_000)),
        Pocket(id: .free, title: "Свободно", opening: Money(kopecks: 1_800_000)),
        Pocket(id: .vacation, title: "Отпуск", opening: Money(kopecks: 600_000))
    ]
}

struct Purchase: Codable, Equatable, Identifiable {
    let id: UUID
    let amount: Money
    let source: Pocket.ID
}

struct Quote: Equatable {
    let purchase: Purchase
    let before: Money
    enum Outcome: Equatable {
        case remaining(Money)
        case shortfall(Money)
    }
    let outcome: Outcome
}

enum PurchaseError: Error, Equatable {
    case invalidAmount, insufficientFunds, conflictingPurchase, invalidHistory
    case unknownPocket, unknownPurchase, staleData, unsupportedVersion
}

enum Entry: Codable, Equatable {
    case debit(Purchase)
    // Full reversal uses the exact original pocket and amount. No caller-supplied credit.
    case reversal(UUID)
}

struct Journal: Codable, Equatable {
    let version: Int
    let pockets: [Pocket]
    var entries: [Entry]

    init(pockets: [Pocket] = Pocket.original, entries: [Entry] = []) {
        version = 2
        self.pockets = pockets
        self.entries = entries
    }
}

struct Wallet: Equatable {
    private(set) var journal: Journal
    private(set) var history: [Purchase] = []
    private(set) var reversedIDs = Set<UUID>()
    private var balances: [Pocket.ID: Money] = [:]
    private var purchases: [UUID: Purchase] = [:]
    var pockets: [Pocket] { journal.pockets }

    init(journal: Journal = Journal()) throws {
        guard journal.version == 2 else { throw PurchaseError.unsupportedVersion }
        guard !journal.pockets.isEmpty else { throw PurchaseError.invalidHistory }
        self.journal = Journal(pockets: journal.pockets)
        for pocket in journal.pockets {
            guard !pocket.id.rawValue.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
                  !pocket.title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
                  pocket.opening.kopecks >= 0, balances[pocket.id] == nil else {
                throw PurchaseError.invalidHistory
            }
            balances[pocket.id] = pocket.opening
        }
        for entry in journal.entries {
            guard try record(entry) else { throw PurchaseError.invalidHistory }
        }
    }

    func balance(_ id: Pocket.ID) -> Money? { balances[id] }

    func quote(_ purchase: Purchase) throws -> Quote {
        guard purchase.amount.kopecks > 0 else { throw PurchaseError.invalidAmount }
        guard let before = balances[purchase.source] else { throw PurchaseError.unknownPocket }
        guard purchases[purchase.id] == nil else { throw PurchaseError.conflictingPurchase }
        let outcome: Quote.Outcome = purchase.amount <= before
            ? .remaining(try before.subtracting(purchase.amount))
            : .shortfall(try purchase.amount.subtracting(before))
        return Quote(purchase: purchase, before: before, outcome: outcome)
    }

    @discardableResult
    mutating func record(_ entry: Entry) throws -> Bool {
        switch entry {
        case .debit(let purchase):
            if let prior = purchases[purchase.id] {
                guard prior == purchase else { throw PurchaseError.conflictingPurchase }
                return false
            }
            guard case .remaining(let remaining) = try quote(purchase).outcome else {
                throw PurchaseError.insufficientFunds
            }
            balances[purchase.source] = remaining
            purchases[purchase.id] = purchase
            history.append(purchase)
        case .reversal(let id):
            guard let prior = purchases[id], let current = balances[prior.source] else {
                throw PurchaseError.unknownPurchase
            }
            guard !reversedIDs.contains(id) else { return false }
            balances[prior.source] = try current.adding(prior.amount)
            reversedIDs.insert(id)
        }
        journal.entries.append(entry)
        return true
    }
}

struct Question: Identifiable {
    let id = UUID()
    var input = "5000"
    var amount: Money? { try? Money.parse(input) }

    func purchase(from pocket: Pocket.ID) throws -> Purchase {
        Purchase(id: id, amount: try Money.parse(input), source: pocket)
    }
}
