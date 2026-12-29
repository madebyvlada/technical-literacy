import XCTest
@testable import Mozhno

/// Arithmetic examples for Decisions.md only. No policy belongs to the app target.
final class PolicyExamplesTests: XCTestCase {
    private func split(_ amount: Money, across days: Int64) throws -> (daily: Money, extraKopecks: Int64) {
        guard days > 0, amount.kopecks >= 0 else { throw PurchaseError.invalidAmount }
        return (Money(kopecks: amount.kopecks / days), amount.kopecks % days)
    }

    func testRollingVersusFixedToday() throws {
        let cash = try Money.parse("18000")
        let price = try Money.parse("5000")
        let after = try cash.subtracting(price)
        let baseline = try split(cash, across: 15)
        let rolling = try split(after, across: 15)
        let tomorrow = try split(after, across: 14)
        XCTAssertEqual(baseline.daily.kopecks, 120000)
        XCTAssertEqual(rolling.daily.kopecks, 86666)
        XCTAssertEqual(rolling.extraKopecks, 10)
        XCTAssertEqual(rolling.daily.kopecks * 15 + rolling.extraKopecks, after.kopecks)
        XCTAssertEqual(try price.subtracting(baseline.daily).kopecks, 380000)
        XCTAssertEqual(tomorrow.daily.kopecks, 92857)
        XCTAssertEqual(tomorrow.extraKopecks, 2)
        XCTAssertThrowsError(try split(cash, across: 0))
    }

    func testSalaryExamplesAndShortfall() throws {
        let pay = try Money.parse("85000")
        let obligations = try Money.parse("50000")
        let residual = try pay.subtracting(obligations)
        let fixedGoal = try Money.parse("10000")
        let proportionalGoal = Money(kopecks: residual.kopecks / 5)
        XCTAssertEqual(try residual.subtracting(fixedGoal).kopecks, 2_500_000)
        XCTAssertEqual(proportionalGoal.kopecks, 700_000)
        XCTAssertEqual(try residual.subtracting(proportionalGoal).kopecks, 2_800_000)
        XCTAssertThrowsError(try Money.parse("45000").subtracting(obligations))
    }

    func testHypotheticalGoalFloorAndExplicitConsent() throws {
        let vacation = try Money.parse("6000")
        let floor = try Money.parse("4000")
        let price = try Money.parse("5000")
        let spendable = try vacation.subtracting(floor)
        XCTAssertEqual(try price.subtracting(spendable).kopecks, 300_000)
        let preview = try vacation.subtracting(price)
        XCTAssertEqual(preview.kopecks, 100_000)
        XCTAssertEqual(try floor.subtracting(preview).kopecks, 300_000)
        let wallet = try Wallet()
        let choice = try Question().purchase(from: .vacation)
        _ = try wallet.quote(choice)
        XCTAssertTrue(wallet.journal.entries.isEmpty)
    }
}
