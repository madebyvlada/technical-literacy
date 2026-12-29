import XCTest
@testable import Mozhno

final class WalletTests: XCTestCase {
    func testInput() {
        for input in ["", "0", "-1", "3,555", "5a", "99999999999999999999999"] {
            XCTAssertThrowsError(try Question(input: input).purchase(from: .free))
        }
        XCTAssertEqual(Question(input: " 5000 ").amount, Money(kopecks: 500000))
    }

    func testPreviewAndChangeSourceAreReadOnly() throws {
        let wallet = try Wallet()
        let question = Question()
        XCTAssertEqual(try wallet.quote(question.purchase(from: .free)).outcome, .remaining(Money(kopecks: 1300000)))
        XCTAssertEqual(try wallet.quote(question.purchase(from: .vacation)).outcome, .remaining(Money(kopecks: 100000)))
        XCTAssertEqual(wallet, try Wallet())
    }

    func testInvalidPurchaseDoesNotMutate() throws {
        var wallet = try Wallet()
        for amount in [0, -1, 200001, Int.max] {
            XCTAssertThrowsError(try wallet.record(.debit(Purchase(id: UUID(), amount: Money(kopecks: Int64(amount)), source: .personal))))
            XCTAssertEqual(wallet, try Wallet())
        }
    }

    func testReplayAndConflictAtZeroBalance() throws {
        var wallet = try Wallet()
        let draft = Question(input: "2000")
        let purchase = try draft.purchase(from: .personal)
        XCTAssertTrue(try wallet.record(.debit(purchase)))
        XCTAssertFalse(try wallet.record(.debit(purchase)))
        XCTAssertThrowsError(try wallet.record(.debit(draft.purchase(from: .free))))
        XCTAssertEqual(wallet.balance(.personal), Money(kopecks: 0))
        XCTAssertEqual(wallet.balance(.free), Money(kopecks: 1800000))
        XCTAssertEqual(wallet.history, [purchase])
        XCTAssertThrowsError(try Wallet(journal: Journal(entries: [.debit(purchase), .debit(purchase)])))
    }

    @MainActor
    func testCancelInvalidatesPendingConfirmation() async throws {
        let store = Store(storage: FailingWrite())
        await store.load()
        let first = try store.begin().purchase(from: .free)
        store.cancel()
        XCTAssertFalse(try store.confirm(first))
        let second = store.begin()
        XCTAssertFalse(try store.confirm(first))
        XCTAssertEqual(store.activeID, second.id)
        XCTAssertEqual(store.wallet, try Wallet())
    }

    @MainActor
    func testCommitOnceAndRestore() async throws {
        let file = URL.temporaryDirectory.appending(path: UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: file) }
        let storage = LocalHistory(url: file)
        let store = Store(storage: storage)
        await store.load()
        let draft = store.begin()
        let purchase = try draft.purchase(from: .vacation)
        try store.select(purchase)
        XCTAssertTrue(try store.confirm(purchase))
        XCTAssertFalse(try store.confirm(purchase))
        XCTAssertFalse(try store.confirm(draft.purchase(from: .free)))
        let relaunched = Store(storage: storage)
        await relaunched.load()
        XCTAssertEqual(relaunched.wallet?.balance(.vacation), Money(kopecks: 100000))
        XCTAssertEqual(relaunched.wallet?.balance(.free), Money(kopecks: 1800000))
        XCTAssertEqual(relaunched.wallet?.history, [purchase])
    }

    @MainActor
    func testWriteFailurePreservesDraftAndBalance() async throws {
        let store = Store(storage: FailingWrite())
        await store.load()
        let purchase = try store.begin().purchase(from: .free)
        try store.select(purchase)
        XCTAssertThrowsError(try store.confirm(purchase))
        XCTAssertEqual(store.wallet, try Wallet())
        XCTAssertEqual(store.activeID, purchase.id)
    }

    @MainActor
    func testCorruptFileIsNotSilentlyResetAndLoadCanRetry() async throws {
        let file = URL.temporaryDirectory.appending(path: UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: file) }
        let bad = Data("invalid".utf8)
        try bad.write(to: file)
        let store = Store(storage: LocalHistory(url: file))
        await store.load()
        XCTAssertTrue(store.loadFailed)
        XCTAssertNil(store.wallet)
        XCTAssertEqual(try Data(contentsOf: file), bad)
        try Data("[]".utf8).write(to: file)
        await store.load()
        XCTAssertFalse(store.loadFailed)
        XCTAssertEqual(store.wallet, try Wallet())
    }
}

private struct FailingWrite: HistoryStorage {
    func load() async throws -> Journal { Journal() }
    func save(_ journal: Journal, replacing previous: Journal) throws { throw CocoaError(.fileWriteOutOfSpace) }
}
