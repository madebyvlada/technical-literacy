# Проверка 27.12.2026 · Xcode 27.2, iPhone 17, iOS 27.2

Сводка из финального журнала xcodebuild. 20 модульных проверок, включая 3 примера неутверждённых правил, и 7 интерфейсных. Все прошли. Сборка Release запущена отдельно без параметров тестов.

[До возврата](Screenshots/Finance/06-Result.png) · [Запрос](Screenshots/Finance/09-ReturnDialog.png) · [После возврата](Screenshots/Finance/10-Returned.png) · [Копейки](Screenshots/Finance/11-Kopecks.png) · [Ошибка записи](Screenshots/Finance/12-SaveError.png) · [Клавиатура](Screenshots/Finance/13-Keyboard.png) · [Release](Screenshots/Finance/14-Release.png)

Тесты работали на отдельном устройстве Mozhno QA 27. Обычные симуляторы не переключались. Сбой записи в UI вызван специально в Debug, повтор записал в отдельный JSON. Миграция, повреждение, повтор команды, конфликт записи и арифметика проверены через XCTest. По экранам проходил XCUITest. Ручная проверка ограничена просмотром реальных снимков и проверкой запуска Release. Повторных интервью, физического устройства, других версий iOS и проверки VoiceOver не было.

Команды из каталога ios/

```sh
xcodebuild -project Mozhno.xcodeproj -scheme Mozhno -destination 'platform=iOS Simulator,name=Mozhno QA 27,OS=27.2' -parallel-testing-enabled NO test
xcodebuild -project Mozhno.xcodeproj -scheme Mozhno -destination 'platform=iOS Simulator,name=Mozhno QA 27,OS=27.2' -configuration Release build
```

| Набор | Проверка | Секунды |
|---|---|---:|
| JournalTests | testBrokenAndFutureFilesStayUntouched | 0.024 |
| JournalTests | testCustomPocketExactAndOneKopeckShort | 0.004 |
| JournalTests | testExactParsingAndLimits | 0.001 |
| JournalTests | testFailedReversalDoesNotPublishCredit | 0.001 |
| JournalTests | testInvalidJournalIsRejected | 0.000 |
| JournalTests | testLegacyMigrationReversalAndRelaunch | 0.005 |
| JournalTests | testLongSequenceConservesEveryKopeck | 0.003 |
| JournalTests | testSelectionBindsSourceAmountAndBack | 0.005 |
| JournalTests | testStaleWriterCannotOverwriteOrRefundTwice | 0.002 |
| PolicyExamplesTests | testHypotheticalGoalFloorAndExplicitConsent | 0.000 |
| PolicyExamplesTests | testRollingVersusFixedToday | 0.000 |
| PolicyExamplesTests | testSalaryExamplesAndShortfall | 0.000 |
| WalletTests | testCancelInvalidatesPendingConfirmation | 0.001 |
| WalletTests | testCommitOnceAndRestore | 0.001 |
| WalletTests | testCorruptFileIsNotSilentlyResetAndLoadCanRetry | 0.002 |
| WalletTests | testInput | 0.000 |
| WalletTests | testInvalidPurchaseDoesNotMutate | 0.000 |
| WalletTests | testPreviewAndChangeSourceAreReadOnly | 0.000 |
| WalletTests | testReplayAndConflictAtZeroBalance | 0.000 |
| WalletTests | testWriteFailurePreservesDraftAndBalance | 0.001 |
| PurchaseUITests | testInvalidEditExactBalanceAndSecondQuestion | 17.716 |
| PurchaseUITests | testKeyboardAndInteractiveDismissal | 15.559 |
| PurchaseUITests | testKopecksAndReviewDismissal | 15.412 |
| PurchaseUITests | testLargeType | 13.951 |
| PurchaseUITests | testPurchaseJourney | 28.104 |
| PurchaseUITests | testReversalCancellationAndRestart | 19.679 |
| PurchaseUITests | testWriteErrorThenRetry | 17.453 |
