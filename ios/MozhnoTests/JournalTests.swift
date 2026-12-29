import XCTest
@testable import Mozhno

final class JournalTests: XCTestCase {
    func testExactParsingAndLimits() throws {
        for (text, units): (String, Int64) in [("0,01", 1), ("3,5", 350), ("7.05", 705),
                                               ("92233720368547758.07", Int64.max)] {
            XCTAssertEqual(try Money.parse(text).kopecks, units)
        }
        for invalid in ["92233720368547758,08", "1.0.5", "1,", ",5", "0,00", "+1", "1e2", "1 00", "1.234"] {
            XCTAssertThrowsError(try Money.parse(invalid))
        }
        XCTAssertThrowsError(try Money(kopecks: .max).adding(Money(kopecks: 1)))
        XCTAssertEqual(money(Money(kopecks: 101)), "1,01 ₽")
    }

    func testCustomPocketExactAndOneKopeckShort() throws {
        let pocket = Pocket(id: .init(rawValue: "books"), title: "Книги", opening: Money(kopecks: 123))
        var wallet = try Wallet(journal: Journal(pockets: [pocket]))
        let over = try Question(input: "1,24").purchase(from: pocket.id)
        XCTAssertEqual(try wallet.quote(over).outcome, .shortfall(Money(kopecks: 1)))
        XCTAssertThrowsError(try wallet.record(.debit(over)))
        XCTAssertThrowsError(try wallet.quote(Question().purchase(from: .free)))
        let exact = try Question(input: "1,23").purchase(from: pocket.id)
        try wallet.record(.debit(exact))
        XCTAssertEqual(wallet.balance(pocket.id)?.kopecks, 0)
        try wallet.record(.reversal(exact.id))
        XCTAssertEqual(wallet.balance(pocket.id)?.kopecks, 123)
        XCTAssertEqual(try Wallet(journal: wallet.journal), wallet)
    }

    func testInvalidJournalIsRejected() throws {
        let p = Pocket.original[0]
        let bad = Pocket(id: p.id, title: p.title, opening: Money(kopecks: -1))
        for pockets in [[], [p, p], [bad]] {
            XCTAssertThrowsError(try Wallet(journal: Journal(pockets: pockets)))
        }
        let debit = try Question().purchase(from: .free)
        let reversal = Entry.reversal(debit.id)
        for entries in [[reversal], [reversal, .debit(debit)], [.debit(debit), reversal, reversal],
                        [.debit(debit), reversal, .debit(debit)]] {
            XCTAssertThrowsError(try Wallet(journal: Journal(entries: entries)))
        }
    }

    func testLongSequenceConservesEveryKopeck() throws {
        var wallet = try Wallet()
        var debits = [Purchase]()
        var outstanding: Int64 = 0
        for i in 1...400 {
            let pocket = wallet.pockets[i % wallet.pockets.count]
            let amount = Int64(i * 713 % 6400 + 1)
            let purchase = Purchase(id: UUID(), amount: Money(kopecks: amount), source: pocket.id)
            if let balance = wallet.balance(pocket.id), balance.kopecks >= amount {
                try wallet.record(.debit(purchase))
                debits.append(purchase)
                outstanding += amount
            } else {
                XCTAssertThrowsError(try wallet.record(.debit(purchase)))
            }
            if i.isMultiple(of: 3), !debits.isEmpty {
                let prior = debits.removeFirst()
                try wallet.record(.reversal(prior.id))
                XCTAssertFalse(try wallet.record(.reversal(prior.id)))
                XCTAssertFalse(try wallet.record(.debit(prior)))
                outstanding -= prior.amount.kopecks
            }
            let amounts = try wallet.pockets.map { try XCTUnwrap(wallet.balance($0.id)).kopecks }
            XCTAssertTrue(amounts.allSatisfy { $0 >= 0 })
            XCTAssertEqual(amounts.reduce(0, +) + outstanding, 2_600_000)
        }
        XCTAssertEqual(try Wallet(journal: wallet.journal), wallet)
    }

    @MainActor
    func testSelectionBindsSourceAmountAndBack() async throws {
        let url = URL.temporaryDirectory.appending(path: UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: url) }
        let store = Store(storage: LocalHistory(url: url))
        await store.load()
        var draft = store.begin()
        let old = try draft.purchase(from: .free)
        try store.select(old)
        store.clearSelection()
        XCTAssertFalse(try store.confirm(old))
        let chosen = try draft.purchase(from: .vacation)
        try store.select(chosen)
        XCTAssertFalse(try store.confirm(old))
        draft.input = "10"
        XCTAssertFalse(try store.confirm(draft.purchase(from: .vacation)))
        XCTAssertFalse(FileManager.default.fileExists(atPath: url.path))
        XCTAssertTrue(try store.confirm(chosen))
        XCTAssertFalse(try store.confirm(chosen))
        XCTAssertEqual(store.wallet?.balance(.free)?.kopecks, 1_800_000)
        XCTAssertEqual(store.wallet?.balance(.vacation)?.kopecks, 100_000)
    }

    @MainActor
    func testLegacyMigrationReversalAndRelaunch() async throws {
        let url = URL.temporaryDirectory.appending(path: UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: url) }
        let id = UUID()
        let legacy = Data(#"[{"id":"\#(id)","rubles":5000,"source":"vacation"}]"#.utf8)
        try legacy.write(to: url)
        let storage = LocalHistory(url: url)
        let store = Store(storage: storage)
        await store.load()
        XCTAssertEqual(store.wallet?.balance(.vacation)?.kopecks, 100_000)
        XCTAssertEqual(try Data(contentsOf: url), legacy)
        XCTAssertTrue(try store.reverse(id))
        let persisted = try Data(contentsOf: url)
        XCTAssertEqual(try JSONDecoder().decode(Journal.self, from: persisted).version, 2)
        let next = Store(storage: storage)
        await next.load()
        XCTAssertFalse(try next.reverse(id))
        XCTAssertEqual(try Data(contentsOf: url), persisted)
        XCTAssertEqual(next.wallet?.journal.entries.count, 2)
        XCTAssertEqual(next.wallet?.history.first?.id, id)
        XCTAssertEqual(next.wallet?.balance(.vacation)?.kopecks, 600_000)
    }

    @MainActor
    func testStaleWriterCannotOverwriteOrRefundTwice() async throws {
        let url = URL.temporaryDirectory.appending(path: UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: url) }
        let storage = LocalHistory(url: url)
        let a = Store(storage: storage)
        let b = Store(storage: storage)
        await a.load()
        await b.load()
        let first = try a.begin().purchase(from: .free)
        let second = try b.begin().purchase(from: .free)
        try a.select(first)
        try b.select(second)
        try a.confirm(first)
        XCTAssertThrowsError(try b.confirm(second))
        let c = Store(storage: storage)
        await c.load()
        try a.reverse(first.id)
        XCTAssertThrowsError(try c.reverse(first.id))
        XCTAssertEqual(c.wallet?.balance(.free)?.kopecks, 1_300_000)
        let saved = try await storage.load()
        XCTAssertEqual(saved.entries, [.debit(first), .reversal(first.id)])
    }

    @MainActor
    func testBrokenAndFutureFilesStayUntouched() async throws {
        let url = URL.temporaryDirectory.appending(path: UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: url) }
        for text in [#"{"version":3,"pockets":[],"entries":[]}"#,
                     #"[{"id":"\#(UUID())","rubles":9223372036854775807,"source":"free"}]"#,
                     #"[{"id":"\#(UUID())","rubles":1,"source":"missing"}]"#] {
            let data = Data(text.utf8)
            try data.write(to: url)
            let store = Store(storage: LocalHistory(url: url))
            await store.load()
            XCTAssertTrue(store.loadFailed)
            XCTAssertNil(store.wallet)
            XCTAssertEqual(try Data(contentsOf: url), data)
        }
    }

    @MainActor
    func testFailedReversalDoesNotPublishCredit() async throws {
        let prior = try Question().purchase(from: .free)
        let store = Store(storage: ReadOnlyHistory(purchase: prior))
        await store.load()
        let previous = store.wallet
        XCTAssertThrowsError(try store.reverse(prior.id))
        XCTAssertEqual(store.wallet, previous)
        XCTAssertEqual(store.wallet?.reversedIDs, [])
    }
}

private struct ReadOnlyHistory: HistoryStorage {
    let purchase: Purchase
    func load() async throws -> Journal { Journal(entries: [.debit(purchase)]) }
    func save(_ journal: Journal, replacing previous: Journal) throws { throw CocoaError(.fileWriteOutOfSpace) }
}
