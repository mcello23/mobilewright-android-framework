# Mobilewright Android & iOS E2E Framework

[![CI](https://github.com/mcello23/mobilewright-android-framework/actions/workflows/ci.yml/badge.svg)](https://github.com/mcello23/mobilewright-android-framework/actions/workflows/ci.yml)
[![Mobilewright](https://img.shields.io/badge/Mobilewright-1.1.0-0EA5E9?style=flat-square)](https://mobilewright.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E?style=flat-square)](LICENSE)

A production-ready, cross-platform mobile end-to-end test automation framework built on **Mobilewright 1.1.0** (`mobilewright` + `@mobilewright/test`), **TypeScript**, the **Screen Object Model**, and **Vitest headless contract tests**.

Designed as a reusable architectural blueprint targeting a sample Android/iOS shopping & catalog app (**ShopKit**), ready to point at any real Android `.apk` or iOS `.ipa`/`.app` via environment variables.

> **Production Proof Point:** Looking for a real-world Android app tested with Mobilewright? Check out [**Onda**](https://github.com/mcello23/onda), my production Jetpack Compose Android radio & podcast app with live Mobilewright E2E tests in [`/e2e`](https://github.com/mcello23/onda/tree/main/e2e).

---

## Architecture

```text
mobilewright-android-framework/
├── mobilewright.config.ts          # Multi-project config (android-emulator, ios-simulator),
│                                   # viewTree: 'on-failure', screenshot: 'only-on-failure',
│                                   # animations: 'off', list + HTML reporters, env overrides
├── src/
│   ├── helpers/
│   │   └── app-lifecycle.ts        # launchFresh(), relaunch(), terminate(), openDeepLink()
│   ├── screens/
│   │   ├── BaseScreen.ts           # Semantic locators, scrollTo(), keyboard & swipe helpers
│   │   ├── LoginScreen.ts          # Masked password fill ({ mask: true }), guest flow
│   │   ├── CatalogScreen.ts        # Search, category chips, chained product listitem filters
│   │   ├── ItemDetailScreen.ts     # Specs/reviews scroll, cart CTA, favorite toggle
│   │   └── SettingsScreen.ts       # Theme, notification switches, runtime locale switching
│   └── fixtures/
│       └── mobile.fixture.ts       # Custom @mobilewright/test fixtures wiring Screen Objects
├── e2e/
│   ├── auth.test.ts                # Valid sign-in, invalid credentials error, guest mode
│   ├── catalog-search.test.ts      # Search filter/clear, category -> detail -> cart, empty state
│   ├── favorites-persistence.test.ts # Scroll + favorite + cold relaunch storage persistence
│   └── settings-and-locale.test.ts # Runtime locale/theme persistence + BCP-47 launch locales
├── tests/
│   └── framework-contract.test.ts  # Headless Vitest contract suite verifying config, Screen
│                                   # Objects, locator chains, and lifecycle helpers in Linux CI
└── .github/workflows/
    ├── ci.yml                      # Runs on every push/PR: npm ci, CLI check, typecheck,
    │                               # headless contract tests, and E2E test discovery (--list)
    └── android-emulator.yml        # On-demand (workflow_dispatch) Android AVD runner via
                                    # reactivecircus/android-emulator-runner@v2
```

### Key Architectural Decisions

1. **Zero brittle selectors or coordinates:** Every interaction uses Mobilewright semantic locators (`getByRole`, `getByLabel`, `getByText`, `getByTestId`) with `.filter()` and `.first()` chaining.
2. **Playwright-style custom fixtures (`src/fixtures/mobile.fixture.ts`):** Specs receive typed `loginScreen`, `catalogScreen`, `itemDetailScreen`, `settingsScreen`, and `appLifecycle` directly — no repetitive `new Screen(screen)` boilerplate in tests.
3. **Failure diagnostics turned on by default:** `viewTree: 'on-failure'` attaches the full JSON accessibility hierarchy next to `screenshot: 'only-on-failure'` in the HTML report, and `animations: 'off'` eliminates transition flakiness.
4. **Secret-safe reporting:** `LoginScreen.signIn()` uses Mobilewright 1.1's `fill(password, { mask: true })` so credentials never leak into step titles or reports.
5. **Fast headless CI feedback loop:** `tests/framework-contract.test.ts` mocks Mobilewright's `Screen`, `Locator`, `Device`, and `App` interfaces in Vitest so config parsing, locator chains, scroll-before-tap sequencing, and lifecycle ordering are verified in under a second on standard `ubuntu-latest` runners.

---

## Mobilewright 1.1 vs. Appium

| Capability | Mobilewright 1.1 | Appium 2 / WebDriverIO |
|---|---|---|
| **API ergonomics** | Playwright-native (`getByRole`, `getByLabel`, `expect(locator).toBeVisible()`) | Selenium/WebDriver commands (`$('~id')`, protocol wrappers) |
| **Auto-waiting & retries** | Built into every locator action and `expect()` assertion | Often requires manual `waitForDisplayed` / custom retry loops |
| **Local setup overhead** | `npm i -D mobilewright @mobilewright/test` (bundles `mobilecli`) | Appium server + UiAutomator2/XCUITest drivers + capabilities boilerplate |
| **Failure debugging** | Built-in Playwright HTML report, failure screenshots, JSON `viewTree: 'on-failure'` | Requires external Allure/screenshot plugins and manual page-source dumps |
| **Cross-platform roles** | Normalized `Role` map across Android Views, Jetpack Compose, UIKit, SwiftUI, RN | Platform-specific XPath / UIAutomator / iOS Predicate strings |
| **Secret masking** | First-class `locator.fill(secret, { mask: true })` | Custom logger/reporter redaction |
| **Device lifecycle & locales** | First-class `app.clearData()` and `device.launchApp(id, { locales: ['pt-BR'] })` | Driver-specific mobile extensions (`mobile: clearApp`, capability restarts) |

---

## Quickstart

### Prerequisites

- **Node.js 22.12+** (CI runs Node 24)
- **Android (optional, for live E2E):** Android SDK (`ANDROID_HOME`, `adb` on `PATH`) + booted Android emulator or USB-debugging device
- **iOS (optional, macOS only):** Xcode + Command Line Tools + booted iOS simulator

### 1. Install & Verify Headless Checks Locally

```bash
git clone https://github.com/mcello23/mobilewright-android-framework.git
cd mobilewright-android-framework
npm ci

# Verify CLI, strict TypeScript, headless contract tests, and E2E test discovery
npx mobilewright --version
npm run typecheck
npm run test:contract
npm run test:e2e:list
```

### 2. Run Live Mobile E2E Tests

Check your local toolchain and connected devices:

```bash
npm run doctor
npm run devices
```

Point the framework at your app binary and bundle/package ID via environment variables:

```bash
# Android Emulator
APP_PATH=./builds/shopkit-debug.apk \
ANDROID_BUNDLE_ID=com.example.shopkit \
MOBILEWRIGHT_DEVICE_ID=emulator-5554 \
npm run test:e2e:android

# iOS Simulator (macOS)
APP_PATH=./builds/ShopKit.app \
IOS_BUNDLE_ID=com.example.shopkit.ios \
npm run test:e2e:ios

# Open HTML report with failure screenshots & JSON accessibility view trees
npm run report
```

### Environment Variables

| Variable | Description | Default |
|---|---|---|
| `APP_PATH` | Path (or cloud URI such as `storage:` / `bs://`) to `.apk` or `.ipa` | _(already installed)_ |
| `ANDROID_APP_PATH` | Android-only override for `APP_PATH` | `APP_PATH` |
| `IOS_APP_PATH` | iOS-only override for `APP_PATH` | `APP_PATH` |
| `ANDROID_BUNDLE_ID` | Android `applicationId` | `com.example.shopkit` |
| `IOS_BUNDLE_ID` | iOS `CFBundleIdentifier` | `com.example.shopkit.ios` |
| `APP_BUNDLE_ID` | Shared fallback bundle ID for both platforms | Platform default |
| `MOBILEWRIGHT_DEVICE_ID` | Explicit Android serial or iOS UDID | Auto-selected |
| `TEST_USER_EMAIL` | Test account email for `e2e/auth.test.ts` | Demo sandbox value |
| `TEST_USER_PASSWORD` | Test account password for `e2e/auth.test.ts` (masked in reports) | Demo sandbox value |

---

## Screen Object Pattern

Every screen extends [`BaseScreen`](src/screens/BaseScreen.ts), exposing semantic getters and high-level domain actions while keeping assertions inside the test specs:

```ts
import { test, expect } from '../src/fixtures/mobile.fixture.js';

test('favorites a product and retains state across relaunch', async ({
  appLifecycle,
  loginScreen,
  catalogScreen,
}) => {
  await appLifecycle.launchFresh();
  await loginScreen.waitUntilReady();
  await loginScreen.continueAsGuest();
  await catalogScreen.waitUntilReady();

  const card = await catalogScreen.scrollToProduct('USB-C Travel Dock', {
    direction: 'up',
    maxSwipes: 12,
  });
  await expect(card).toBeVisible();

  await catalogScreen.toggleFavorite('USB-C Travel Dock');
  await appLifecycle.relaunch(); // Terminates & relaunches without clearing data

  await catalogScreen.openFavoritesTab();
  await expect(catalogScreen.productCard('USB-C Travel Dock')).toBeVisible();
});
```

---

## CI & Android Emulator Setup

This repository ships two complementary GitHub Actions workflows:

1. **[`.github/workflows/ci.yml`](.github/workflows/ci.yml)** — Runs automatically on every push and PR to `main` on `ubuntu-latest`:
   - `npm ci`
   - `npx mobilewright --version`
   - `npm run typecheck`
   - `npm run test:contract` (Vitest headless contract tests)
   - `npm run test:e2e:list` (verifies `mobilewright.config.ts` and all 20 project-scoped E2E tests resolve cleanly)
2. **[`.github/workflows/android-emulator.yml`](.github/workflows/android-emulator.yml)** — Triggered manually via `workflow_dispatch` to run the full Android E2E suite on a KVM-accelerated AVD using `reactivecircus/android-emulator-runner@v2`:
   - Accepts `api_level`, `apk_path`, `bundle_id`, and `test_filter` inputs.
   - Disables system animations (`disable-animations: true`) and uploads `mobilewright-report/` and `test-results/` on `if: always()`.

---

## Related Production Project

- **[Onda](https://github.com/mcello23/onda)** — My production Jetpack Compose Android radio & podcast application, verified end-to-end with Mobilewright (`mobilewright.config.ts` + live Android emulator suites covering playback, search, favorites persistence, podcasts, and runtime locale switching).

---

## Author & License

Created and maintained by **Marcelo Costa** ([@mcello23](https://github.com/mcello23)).
Released under the [MIT License](LICENSE).
