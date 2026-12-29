import SwiftUI

@main
struct MozhnoApp: App {
    @State private var store: Store

    init() {
        MozhnoFonts.register()
        let directory = URL.applicationSupportDirectory
        var file = directory.appending(path: "purchases.json")
        #if DEBUG
        if let testRun = ProcessInfo.processInfo.environment["MOZHNO_TEST_RUN"],
           let id = UUID(uuidString: testRun) {
            file = URL.temporaryDirectory.appending(path: id.uuidString + ".json")
            if ProcessInfo.processInfo.environment["MOZHNO_FAIL_FIRST_WRITE"] == "1" {
                _store = State(initialValue: Store(storage: RetryFixture(file: LocalHistory(url: file))))
                return
            }
        }
        #endif
        _store = State(initialValue: Store(storage: LocalHistory(url: file)))
    }

    var body: some Scene {
        WindowGroup { HomeView(store: store) }
    }
}

#if DEBUG
private final class RetryFixture: HistoryStorage {
    private let file: LocalHistory
    @MainActor private var shouldFail = true
    init(file: LocalHistory) { self.file = file }
    func load() async throws -> Journal { try await file.load() }
    @MainActor func save(_ journal: Journal, replacing previous: Journal) throws {
        if shouldFail {
            shouldFail = false
            throw CocoaError(.fileWriteOutOfSpace)
        }
        try file.save(journal, replacing: previous)
    }
}
#endif
