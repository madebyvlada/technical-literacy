import Foundation
import Observation

protocol HistoryStorage: Sendable {
    func load() async throws -> Journal
    @MainActor func save(_ journal: Journal, replacing previous: Journal) throws
}

struct LocalHistory: HistoryStorage {
    let url: URL

    private struct LegacyPurchase: Decodable {
        let id: UUID
        let rubles: Int64
        let source: String
    }

    private func read() throws -> Journal {
        let data: Data
        do {
            data = try Data(contentsOf: url)
        } catch CocoaError.fileReadNoSuchFile {
            return Journal()
        }
        let decoder = JSONDecoder()
        if let legacy = try? decoder.decode([LegacyPurchase].self, from: data) {
            let entries = try legacy.map { row in
                Entry.debit(Purchase(id: row.id, amount: try .wholeRubles(row.rubles),
                                     source: Pocket.ID(rawValue: row.source)))
            }
            return Journal(entries: entries)
        }
        return try decoder.decode(Journal.self, from: data)
    }

    func load() async throws -> Journal { try read() }

    // One writer at a time in this app. Refuse to overwrite another scene's newer journal.
    @MainActor func save(_ journal: Journal, replacing previous: Journal) throws {
        guard try read() == previous else { throw PurchaseError.staleData }
        try FileManager.default.createDirectory(at: url.deletingLastPathComponent(),
                                                withIntermediateDirectories: true)
        try JSONEncoder().encode(journal).write(to: url, options: .atomic)
    }
}

@Observable @MainActor
final class Store {
    private let storage: any HistoryStorage
    private(set) var wallet: Wallet?
    private(set) var loadFailed = false
    private var loading = false
    private(set) var activeID: UUID?
    private(set) var selection: Quote?

    init(storage: any HistoryStorage) { self.storage = storage }

    func load() async {
        guard !loading, wallet == nil else { return }
        loading = true
        defer { loading = false }
        loadFailed = false
        do {
            wallet = try Wallet(journal: await storage.load())
        } catch {
            loadFailed = true
        }
    }

    func begin() -> Question {
        let question = Question()
        activeID = question.id
        selection = nil
        return question
    }

    func clearSelection() { selection = nil }

    func cancel() {
        activeID = nil
        clearSelection()
    }

    @discardableResult
    func select(_ purchase: Purchase) throws -> Quote {
        guard let wallet, activeID == purchase.id else { throw PurchaseError.staleData }
        clearSelection()
        let preview = try wallet.quote(purchase)
        selection = preview
        return preview
    }

    @discardableResult
    func confirm(_ purchase: Purchase) throws -> Bool {
        guard activeID == purchase.id, let selection, selection.purchase == purchase,
              let wallet, try wallet.quote(purchase) == selection else { return false }
        guard try commit(.debit(purchase)) else { return false }
        cancel()
        return true
    }

    @discardableResult
    func reverse(_ id: UUID) throws -> Bool {
        guard activeID == nil else { throw PurchaseError.staleData }
        return try commit(.reversal(id))
    }

    // No suspension between validating, writing atomically and publishing.
    private func commit(_ entry: Entry) throws -> Bool {
        guard var updated = wallet else { throw PurchaseError.staleData }
        let previous = updated.journal
        guard try updated.record(entry) else { return false }
        try storage.save(updated.journal, replacing: previous)
        wallet = updated
        return true
    }
}
