import Foundation

/// All stored amounts are integer kopecks. A negative balance is never valid.
struct Money: Codable, Equatable, Comparable {
    let kopecks: Int64

    static func < (lhs: Self, rhs: Self) -> Bool { lhs.kopecks < rhs.kopecks }

    static func wholeRubles(_ value: Int64) throws -> Self {
        let (units, overflow) = value.multipliedReportingOverflow(by: 100)
        guard !overflow, value >= 0 else { throw PurchaseError.invalidAmount }
        return Money(kopecks: units)
    }

    static func parse(_ input: String) throws -> Self {
        let text = input.trimmingCharacters(in: .whitespacesAndNewlines)
        let parts = text.split(omittingEmptySubsequences: false) { $0 == "," || $0 == "." }
        guard (1...2).contains(parts.count),
              parts.allSatisfy({ !$0.isEmpty && $0.allSatisfy { $0.isASCII && $0.isNumber } }),
              let rubles = Int64(parts[0]) else { throw PurchaseError.invalidAmount }
        var fraction: Int64 = 0
        if parts.count == 2 {
            guard parts[1].count <= 2, let digits = Int64(parts[1]) else { throw PurchaseError.invalidAmount }
            fraction = digits * (parts[1].count == 1 ? 10 : 1)
        }
        let amount = try wholeRubles(rubles).adding(Money(kopecks: fraction))
        guard amount.kopecks > 0 else { throw PurchaseError.invalidAmount }
        return amount
    }

    func adding(_ other: Self) throws -> Self {
        let (sum, overflow) = kopecks.addingReportingOverflow(other.kopecks)
        guard !overflow, kopecks >= 0, other.kopecks >= 0 else { throw PurchaseError.invalidAmount }
        return Self(kopecks: sum)
    }

    func subtracting(_ other: Self) throws -> Self {
        guard other.kopecks >= 0, self >= other else { throw PurchaseError.insufficientFunds }
        return Self(kopecks: kopecks - other.kopecks)
    }
}
