# SauceDemo Playwright Framework

Playwright Test automation for [SauceDemo](https://www.saucedemo.com/), written in JavaScript with ECMAScript modules (ESM) and the Page Object Model (POM).

## Project structure

```text
saucedemo-playwright-framework/
├── .github/
│   └── agents/                 # Repository-specific Copilot agent instructions
├── pages/
│   ├── InventoryPage.js        # Inventory locators and product/cart/sort actions
│   └── LoginPage.js             # Login locators and login-page actions
├── tests/
│   ├── example.spec.js          # Playwright starter examples
│   ├── inventory.spec.js        # Inventory, cart, and product sorting scenarios
│   └── login.spec.js            # Successful and unsuccessful login scenarios
├── playwright.config.js         # Test discovery, browser projects, retries, reporter
├── package.json                 # Project metadata, dependencies, and ESM mode
└── package-lock.json            # Locked dependency versions
```

Playwright generates `test-results/` and `playwright-report/` when tests run. These are output directories, not source files.

## Prerequisites

- Node.js and npm
- Playwright browser binaries. If they are not installed yet, run:

  ```bash
  npx playwright install
  ```

Install project dependencies from the project directory:

```bash
npm install
```

## Run tests

Run all tests in Chromium:

```bash
npx playwright test --project=chromium
```

Run only the login scenarios:

```bash
npx playwright test tests/login.spec.js --project=chromium
```

Run only the inventory scenarios:

```bash
npx playwright test tests/inventory.spec.js --project=chromium
```

Tests run headless by default. To show the browser window on macOS/Linux:

```bash
HEADLESS=false npx playwright test tests/login.spec.js --project=chromium
```

In PowerShell, set the variable for the command like this:

```powershell
$env:HEADLESS="false"; npx playwright test tests/login.spec.js --project=chromium
```

The Playwright configuration also defines Firefox and WebKit projects. Replace `chromium` with `firefox` or `webkit` to run a project in a different browser.

## Debug tests and view reports

Open Playwright's interactive debugger for the login tests:

```bash
npx playwright test tests/login.spec.js --project=chromium --debug
```

After a test run, open the HTML report:

```bash
npx playwright show-report
```

## Framework conventions

- Each test receives an isolated Playwright `page` fixture.
- Login setup for inventory scenarios is performed in `beforeEach()`.
- Page objects keep page locators and reusable interactions; tests keep assertions.
- ESM imports and exports are used throughout the framework.
- Locator actions and web-first assertions use Playwright auto-waiting; avoid fixed sleeps.
