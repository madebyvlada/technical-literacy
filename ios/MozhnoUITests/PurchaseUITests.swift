import XCTest

@MainActor
final class PurchaseUITests: XCTestCase {
    private let app = XCUIApplication()

    override func setUp() async throws {
        continueAfterFailure = false
        app.launchEnvironment["MOZHNO_TEST_RUN"] = UUID().uuidString
        app.launchArguments = ["-AppleLanguages", "(ru)", "-AppleLocale", "ru_RU"]
    }

    private func openTab(_ id: String) {
        let tab = app.buttons["tab." + id]
        XCTAssertTrue(tab.exists || tab.waitForExistence(timeout: 8), "Missing tab." + id)
        tab.tap()
    }

    private func tap(_ id: String) {
        let button = app.buttons[id]
        XCTAssertTrue(button.exists || button.waitForExistence(timeout: 8), "Missing " + id)
        if !button.isHittable { app.swipeUp() }
        button.tap()
    }

    private func check(_ id: String, _ amount: Int) {
        let row = app.descendants(matching: .any)[id].firstMatch
        XCTAssertTrue(row.exists || row.waitForExistence(timeout: 8))
        XCTAssertEqual(row.label.filter(\.isNumber), String(amount), row.label)
    }

    private func swipeDownSheet() {
        let start = app.navigationBars.firstMatch.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
        let end = app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.92))
        start.press(forDuration: 0.05, thenDragTo: end)
        XCTAssertTrue(app.buttons["cancel"].waitForNonExistence(timeout: 5))
    }

    private func capture(_ name: String) {
        let image = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        image.name = name
        image.lifetime = .keepAlways
        add(image)
    }

    func testPurchaseJourney() {
        app.launch()
        capture("01-Home")
        openTab("accounts")
        check("balance.free", 18000)
        capture("01b-Accounts")
        openTab("more")
        capture("01c-DesignSystem")
        openTab("kei")
        tap("ask")
        XCTAssertTrue(app.textFields["amount"].waitForExistence(timeout: 5))
        capture("02-Question")
        tap("choose")
        XCTAssertTrue(app.buttons["source.free"].waitForExistence(timeout: 5))
        capture("03-Pockets")
        tap("source.personal")
        XCTAssertTrue(app.buttons["change"].waitForExistence(timeout: 5))
        XCTAssertFalse(app.buttons["confirm"].exists)
        capture("04-Insufficient")
        tap("change")
        tap("source.free")
        check("remaining", 13000)
        tap("cancel")
        openTab("accounts")
        check("balance.free", 18000)
        openTab("kei")
        XCTAssertFalse(app.descendants(matching: .any)["receipt"].exists)
        tap("ask")
        tap("choose")
        app.navigationBars.buttons.element(boundBy: 0).tap()
        XCTAssertTrue(app.textFields["amount"].waitForExistence(timeout: 5))
        tap("choose")
        tap("source.free")
        check("remaining", 13000)
        tap("change")
        tap("source.vacation")
        check("remaining", 1000)
        capture("05-Review")
        tap("confirm")
        check("receipt", 5000)
        capture("06-Result")
        openTab("accounts")
        check("balance.personal", 2000)
        check("balance.free", 18000)
        check("balance.vacation", 1000)
        app.terminate()
        app.launch()
        openTab("accounts")
        check("balance.vacation", 1000)
        check("balance.free", 18000)
    }

    func testKeyboardAndInteractiveDismissal() {
        app.launch()
        tap("ask")
        let field = app.textFields["amount"]
        XCTAssertTrue(field.waitForExistence(timeout: 5))
        field.tap()
        field.typeText("0")
        XCTAssertEqual(field.value as? String, "50000")
        tap("choose")
        tap("source.free")
        XCTAssertTrue(app.buttons["change"].waitForExistence(timeout: 5))
        XCTAssertFalse(app.buttons["confirm"].exists)
        swipeDownSheet()
        XCTAssertTrue(app.buttons["ask"].waitForExistence(timeout: 5))
        openTab("accounts")
        check("balance.free", 18000)
        openTab("kei")
        tap("ask")
        XCTAssertTrue(field.waitForExistence(timeout: 5))
        XCTAssertEqual(field.value as? String, "5000")
        tap("cancel")
    }

    func testLargeType() {
        app.launchArguments += ["-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityXL"]
        app.launch()
        tap("ask")
        tap("choose")
        tap("source.free")
        check("remaining", 13000)
        capture("07-LargeType")
        app.swipeUp()
        capture("08-LargeTypeAction")
        tap("confirm")
        openTab("accounts")
        check("balance.free", 13000)
    }

    func testReversalCancellationAndRestart() {
        app.launch()
        tap("ask")
        tap("choose")
        tap("source.vacation")
        tap("confirm")
        openTab("accounts")
        check("balance.vacation", 1000)
        openTab("kei")
        tap("reverse")
        let dialog = app.alerts["Вернуть деньги?"].firstMatch
        XCTAssertTrue(dialog.waitForExistence(timeout: 5))
        // iOS exposes both the alert button and its nested label as buttons.
        dialog.buttons["cancelReverse"].firstMatch.tap()
        openTab("accounts")
        check("balance.vacation", 1000)
        openTab("kei")
        tap("reverse")
        XCTAssertTrue(dialog.buttons["confirmReverse"].firstMatch.waitForExistence(timeout: 5))
        capture("09-ReturnDialog")
        dialog.buttons["confirmReverse"].firstMatch.tap()
        check("reversed", 5000)
        check("receipt", 5000)
        XCTAssertFalse(app.buttons["reverse"].exists)
        capture("10-Returned")
        openTab("accounts")
        check("balance.vacation", 6000)
        check("balance.free", 18000)
        app.terminate()
        app.launch()
        check("reversed", 5000)
        XCTAssertFalse(app.buttons["reverse"].exists)
        openTab("accounts")
        check("balance.vacation", 6000)
    }

    func testKopecksAndReviewDismissal() {
        app.launch()
        tap("ask")
        let field = app.textFields["amount"]
        XCTAssertTrue(field.waitForExistence(timeout: 5))
        field.tap()
        field.typeText(",01")
        capture("13-Keyboard")
        tap("doneEditing")
        tap("choose")
        tap("source.personal")
        check("shortfall", 300001)
        tap("change")
        tap("source.free")
        check("remaining", 1299999)
        capture("11-Kopecks")
        swipeDownSheet()
        XCTAssertTrue(app.buttons["ask"].waitForExistence(timeout: 5))
        openTab("accounts")
        check("balance.free", 18000)
        openTab("kei")
        XCTAssertFalse(app.descendants(matching: .any)["receipt"].exists)
    }

    func testWriteErrorThenRetry() {
        app.launchEnvironment["MOZHNO_FAIL_FIRST_WRITE"] = "1"
        app.launch()
        tap("ask")
        tap("choose")
        tap("source.free")
        tap("confirm")
        let alert = app.alerts.firstMatch
        XCTAssertTrue(alert.waitForExistence(timeout: 5))
        capture("12-SaveError")
        alert.buttons.firstMatch.tap()
        check("remaining", 13000)
        tap("confirm")
        check("receipt", 5000)
        openTab("accounts")
        check("balance.free", 13000)
        app.terminate()
        app.launch()
        openTab("accounts")
        check("balance.free", 13000)
    }

    func testInvalidEditExactBalanceAndSecondQuestion() {
        app.launch()
        tap("ask")
        let field = app.textFields["amount"]
        XCTAssertTrue(field.waitForExistence(timeout: 5))
        field.tap()
        let delete = XCUIKeyboardKey.delete.rawValue
        field.typeText(String(repeating: delete, count: 4) + "0")
        XCTAssertFalse(app.buttons["choose"].isEnabled)
        field.typeText(delete + "2000")
        tap("doneEditing")
        tap("choose")
        tap("source.personal")
        check("remaining", 0)
        tap("confirm")
        check("receipt", 2000)
        openTab("accounts")
        check("balance.personal", 0)
        openTab("kei")
        tap("ask")
        tap("choose")
        tap("source.personal")
        check("shortfall", 5000)
        XCTAssertFalse(app.buttons["confirm"].exists)
        tap("cancel")
        check("receipt", 2000)
        openTab("accounts")
        check("balance.personal", 0)
    }
}
