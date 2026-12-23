# Roacs Mobile Automation Framework (Appium 2 + Flutter + WebdriverIO)

A production-ready, reusable mobile UI automation testing framework built for **Flutter** applications on **Android** (UiAutomator2) and **iOS** (XCUITest) using **Appium 2**, **WebdriverIO**, **Mocha**, **Page Object Model (POM)**, and **Allure Reports**.

---

## 1. Framework Overview

This framework enables QA engineers at **Roacs Corporation** to write a single JavaScript test suite that runs against both Android and iOS builds of any Flutter application exposing standard accessibility identifiers.

Key capabilities:
- **Cross-platform**: Single POM and Mocha test suite for Android & iOS.
- **Flutter Accessibility First**: Uses native `~accessibility-id` selectors backed by Flutter `Semantics`.
- **Environment-driven**: Supports `development`, `staging`, and `production` via `.env`.
- **Resilient Execution**: Explicit waits, configurable retries, automatic failure screenshots, and Winston logging with sensitive-data masking.
- **Rich Reporting**: Allure Reports with pass/fail metrics, duration, environment metadata, and embedded failure screenshots.
- **CI/CD Ready**: GitHub Actions workflows for Android Emulator (Linux) and iOS Simulator (macOS).

---

## 2. Architecture

```text
roacs-mobile-automation/
├── .github/workflows/
│   ├── android-tests.yml          # GitHub Actions Android CI workflow
│   └── ios-tests.yml              # GitHub Actions iOS CI workflow
├── apps/
│   ├── android/                   # Place .apk builds here (gitignored)
│   └── ios/                       # Place .app / .ipa builds here (gitignored)
├── config/
│   ├── android.capabilities.js    # UiAutomator2 capabilities
│   ├── ios.capabilities.js        # XCUITest & WDA capabilities
│   ├── environments.js            # dev / staging / prod configuration
│   ├── locators.js                # Centralized Flutter accessibility IDs
│   └── wdio.base.conf.js          # Shared WebdriverIO, Mocha & Allure hooks
├── pages/
│   ├── BasePage.js                # Shared element, wait, gesture & screenshot methods
│   ├── LoginPage.js
│   ├── RegisterPage.js
│   ├── DashboardPage.js
│   └── ProfilePage.js
├── tests/
│   ├── fixtures/testData.js       # Non-sensitive test data & expected messages
│   └── specs/
│       ├── login.test.js
│       ├── register.test.js
│       ├── dashboard.test.js
│       ├── profile.test.js
│       └── smoke.test.js
├── utils/
│   ├── CommonActions.js           # Clicks, text entry, swipes, scrolling
│   ├── FlutterDriverHelper.js     # Optional Appium Flutter Driver fallback
│   ├── Logger.js                  # Winston logger with credential redaction
│   ├── PlatformUtils.js           # Android/iOS detection, keyboard & app lifecycle
│   ├── ScreenshotUtils.js         # PNG capture + Allure attachment
│   ├── TestDataManager.js         # Dynamic QA user generation & env credentials
│   └── WaitUtils.js               # Explicit condition-based waits
├── scripts/
│   └── validate.js                # Syntax & WDIO config validator
├── reports/                       # Allure results & generated HTML reports
├── screenshots/                   # Captured failure & manual screenshots
├── logs/                          # execution.log & errors.log
├── wdio.android.conf.js           # Android WDIO entrypoint
├── wdio.ios.conf.js               # iOS WDIO entrypoint
├── .env.example                   # Environment template
├── .gitignore
├── package.json
└── package-lock.json
```

---

## 3. Prerequisites

- **Node.js LTS** (v20.x or v22.x recommended) and **npm**
- **Java JDK 17** (required for Android SDK tools & Allure CLI)
- **Git**
- **Appium Inspector** (recommended for inspecting Flutter accessibility trees)
- **Android Studio / Android SDK** (for Android testing on Windows/macOS/Linux)
- **macOS + Xcode** (required for iOS simulators and physical iOS devices)

---

## 4. Windows Android Setup

1. Install **Java JDK 17** and set `JAVA_HOME` (e.g., `C:\Program Files\Eclipse Adoptium\jdk-17...`).
2. Install **Android Studio** and via **SDK Manager** install:
   - Android SDK Platform (API 34+)
   - Android SDK Build-Tools
   - Android SDK Platform-Tools
   - Android Emulator
3. Set Windows Environment Variables:
   - `ANDROID_HOME` = `D:\Android\Sdk` (or `%LOCALAPPDATA%\Android\Sdk`)
   - Add `%ANDROID_HOME%\platform-tools` and `%ANDROID_HOME%\emulator` to `Path`.
4. Verify in PowerShell:
   ```powershell
   java -version
   adb version
   emulator -list-avds
   ```

---

## 5. macOS iOS Setup

> **Note:** iOS automation requires a Mac with Xcode installed.

1. Install **Xcode** from the Mac App Store and accept the license:
   ```bash
   sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
   sudo xcodebuild -license accept
   ```
2. Install **Xcode Command Line Tools**:
   ```bash
   xcode-select --install
   ```
3. Install **Carthage** / **ios-deploy** (if testing on physical iOS devices):
   ```bash
   brew install ios-deploy
   ```

---

## 6. Appium Installation

Appium 2 is included as a project `devDependency`, or you can install it globally:

```bash
# Project-local (already installed via npm install)
npx appium -v

# Or global installation
npm install -g appium
```

---

## 7. Driver Installation

Install the required Appium 2 drivers:

```bash
# Android driver (Appium 2 compatible)
npx appium driver install uiautomator2@3

# iOS driver (macOS only)
npx appium driver install xcuitest

# Verify installed drivers
npx appium driver list --installed
```

---

## 8. Android Emulator Setup

1. Open **Android Studio > Device Manager > Create Device** (e.g., Pixel 6, API 34+ with Google APIs).
2. Start an emulator from CLI:
   ```powershell
   emulator -avd Medium_Phone_API_37.0
   ```
3. Verify the device is online:
   ```powershell
   adb devices
   ```
4. Update `.env` with `ANDROID_DEVICE_NAME` and `ANDROID_PLATFORM_VERSION`.

---

## 9. iOS Simulator Setup

1. List available simulators on macOS:
   ```bash
   xcrun simctl list devices available
   ```
2. Boot a simulator:
   ```bash
   xcrun simctl boot "iPhone 15"
   open -a Simulator
   ```
3. For **physical iOS devices**, connect via USB, trust the computer, enable **Developer Mode** on iOS (`Settings > Privacy & Security > Developer Mode`), and set `IOS_UDID` and `IOS_XCODE_ORG_ID` in `.env` so Xcode signs WebDriverAgent.

---

## 10. Application Build Configuration

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Place your Flutter app builds in `apps/`:
   - **Android**: `apps/android/app-debug.apk` (built via `flutter build apk --debug` or `--profile`)
   - **iOS Simulator**: `apps/ios/Runner.app` (built via `flutter build ios --simulator`)
   - **iOS Physical Device**: `apps/ios/Runner.ipa` (signed ad-hoc/development IPA)
3. Configure `ANDROID_APP_PACKAGE`, `ANDROID_APP_ACTIVITY`, and `IOS_BUNDLE_ID` in `.env`.

---

## 11. Flutter Accessibility Preparation

### Critical Rule
**Flutter `Key('...')` values do NOT automatically become native Android `content-desc` or iOS `accessibilityIdentifier` attributes.**

To make Flutter widgets reliably discoverable by **UiAutomator2** and **XCUITest** using WebdriverIO's `~identifier` selector, Flutter developers must wrap widgets with `Semantics`:

```dart
Semantics(
  identifier: 'login-email', // Maps to resource-id / accessibilityIdentifier (Flutter 3.19+)
  label: 'login-email',      // Maps to content-desc (Android) / accessibilityLabel (iOS)
  textField: true,
  child: TextFormField(
    controller: emailController,
    decoration: const InputDecoration(hintText: 'Email'),
  ),
)
```

For buttons:
```dart
Semantics(
  identifier: 'login-button',
  label: 'login-button',
  button: true,
  child: ElevatedButton(
    onPressed: _onLoginPressed,
    child: const Text('Login'),
  ),
)
```

### Expected Accessibility Identifiers
All identifiers used by this framework are centralized in [`config/locators.js`](config/locators.js). The target Flutter app must expose:

| Screen | Required Identifiers |
| :--- | :--- |
| **Login** | `login-screen`, `login-email`, `login-password`, `login-password-toggle`, `login-button`, `login-forgot-password`, `login-register-link`, `login-error`, `login-email-error`, `login-password-error` |
| **Register** | `register-screen`, `register-name`, `register-email`, `register-password`, `register-confirm-password`, `register-button`, `register-login-link`, `register-error`, `register-success` |
| **Dashboard** | `dashboard-screen`, `dashboard-welcome`, `nav-home-tab`, `nav-explore-tab`, `nav-notifications-tab`, `nav-profile-tab`, `dashboard-profile-button`, `dashboard-logout-button`, `logout-confirm-button` |
| **Profile** | `profile-screen`, `profile-name-text`, `profile-email-text`, `profile-bio-text`, `profile-edit-button`, `profile-name-input`, `profile-bio-input`, `profile-phone-input`, `profile-save-button`, `profile-cancel-button`, `profile-update-success` |

### Validating with Appium Inspector
1. Start Appium (`npm run appium:start`).
2. Open **Appium Inspector**, connect to `127.0.0.1:4723` with your `.apk` or `.app` capabilities.
3. Verify each widget appears in the native tree with `accessibility id` matching `config/locators.js`.

### Optional Appium Flutter Driver Fallback
If a custom Flutter Canvas widget cannot expose native Semantics, [`utils/FlutterDriverHelper.js`](utils/FlutterDriverHelper.js) provides `switchContext('FLUTTER')`, `byValueKey()`, and `byText()`. To use it:
1. Enable `enableFlutterDriverExtension()` in the Flutter app's `main.dart` (debug/profile builds only).
2. Install `npx appium driver install flutter`.
3. Set `FLUTTER_DRIVER_ENABLED=true` in `.env` and update `automationName` to `Flutter` for those specific sessions.

---

## 12. How to Create Test Cases

1. Add a new spec file under `tests/specs/` (e.g., `tests/specs/checkout.test.js`).
2. Tag `describe` or `it` blocks with `@smoke`, `@regression`, or `@critical`.
3. Use `PlatformUtils.relaunchApp()` in `beforeEach` for test independence.
4. Use Page Objects instead of raw `$` selectors in tests.

---

## 13. How to Create Page Objects

1. Add locators to `config/locators.js`.
2. Create `pages/NewScreenPage.js` extending `BasePage`:
   ```javascript
   const BasePage = require('./BasePage');
   const Locators = require('../config/locators');

   class NewScreenPage extends BasePage {
       async waitForScreenLoaded() {
           await this.verifyElementDisplayed(Locators.newScreen.container);
       }
   }
   module.exports = new NewScreenPage();
   ```

---

## 14. How to Run Tests

```bash
# Validate JS syntax and WDIO configs (no device required)
npm run lint:syntax

# Run full Android suite
npm run test:android

# Run full iOS suite (macOS)
npm run test:ios

# Run tagged suites
npm run test:smoke:android
npm run test:smoke:ios
npm run test:regression
npm run test:critical:android

# Run a single spec file
npx wdio run wdio.android.conf.js --spec tests/specs/login.test.js
```

---

## 15. How to Generate Reports (Allure Reporting Framework)

The framework includes a full Allure reporting pipeline with:
- **Step-by-step execution tracking** (`helpers/allure.helper.js`)
- **Automatic failure screenshots, MP4 video recordings (`helpers/video.helper.js`), stack traces, and sanitized execution logs**
- **Automatic failure categorization** (`config/categories.json`: Application Defects, Timeout Failures, Connection & Session Failures, Environment Failures, Automation Script Defects)
- **Historical trend preservation** (`scripts/allure-report.js` copies `reports/allure-report/history` into `reports/allure-results/history` before each generation)
- **Environment & Executor metadata** (`environment.properties` & `executor.json` generated automatically)

```bash
# Generate static HTML Allure report (preserves history trends automatically)
npm run allure:generate

# Open the generated Allure report in your browser
npm run allure:open

# Serve results directly
npm run allure:serve

# Clean old Allure results, reports, and videos
npm run allure:clean
```

---

## 16. Troubleshooting Common Issues

| Issue | Resolution |
| :--- | :--- |
| **Element not found (`~login-email`)** | Confirm Flutter widget is wrapped in `Semantics(label: 'login-email', identifier: 'login-email')` and inspect with Appium Inspector. |
| **`UiAutomator2` / `XCUITest` driver missing** | Run `npx appium driver install uiautomator2` or `xcuitest`. |
| **`ANDROID_HOME` not set** | Export `ANDROID_HOME` and add `platform-tools` to `PATH`. |
| **WDA fails to launch on physical iOS device** | Verify `IOS_UDID`, `IOS_XCODE_ORG_ID`, and Developer Mode on the iPhone. |
| **Appium port 4723 already in use** | Stop existing Appium processes or set `START_APPIUM_SERVICE=false` in `.env` to use an already running server. |

---

## 17. GitHub Actions Integration

Workflows are located in [`.github/workflows/android-tests.yml`](.github/workflows/android-tests.yml) and [`.github/workflows/ios-tests.yml`](.github/workflows/ios-tests.yml).

Configure the following **GitHub Repository Secrets**:
- `ANDROID_APK_URL` / `IOS_APP_URL`: URL to download the latest build artifact (or replace the download step with `flutter build`).
- `ANDROID_APP_PACKAGE` / `IOS_BUNDLE_ID`: Application identifier.
- `TEST_USER_EMAIL`, `TEST_USER_PASSWORD`, `TEST_DUPLICATE_EMAIL`: Dedicated QA test credentials.

---

## 18. Reusing This Framework for Another Flutter App

1. Clone or copy this repository.
2. Update `.env` with the new app's `ANDROID_APP_PATH`, `ANDROID_APP_PACKAGE`, `IOS_APP_PATH`, and `IOS_BUNDLE_ID`.
3. Update `config/locators.js` to match the new app's `Semantics` identifiers.
4. Add or update Page Objects in `pages/` and Specs in `tests/specs/`.
5. Run `npm run lint:syntax` and `npm run test:smoke:android`.
#   r o a c s - a u t o m a t i o n 
 
 