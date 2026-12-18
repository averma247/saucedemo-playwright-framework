# SauceDemo Playwright Framework

Playwright Test automation for [SauceDemo](https://www.saucedemo.com/), written in JavaScript with ECMAScript modules (ESM) and the Page Object Model (POM).

## Project structure

```text
saucedemo-playwright-framework/
├── .github/
│   ├── agents/                  # Repository-specific Copilot agent instructions
│   └── workflows/
│       └── playwright.yml       # CI runs tests in Chromium, Firefox, and WebKit
├── pages/
│   ├── CartPage.js              # Cart item locators and quantity reads
│   ├── InventoryPage.js         # Inventory locators and product/cart/sort actions
│   ├── LoginPage.js             # Login locators and login-page actions
│   └── ProductDetailsPage.js    # Product details and return navigation
├── tests/
│   ├── helpers/
│   │   └── loginAsStandardUser.js # Shared standard-user login setup
│   ├── test-data/
│   │   ├── credentials.js       # Demo credentials, overridable with environment variables
│   │   └── products.js          # Shared product names and expected prices
│   ├── cart.spec.js              # Cart and inventory-to-cart scenarios
│   ├── inventory.spec.js         # Inventory content and sorting scenarios
│   ├── login.spec.js             # Successful and unsuccessful login scenarios
│   └── product-details.spec.js   # Product detail scenarios
├── playwright.config.js          # Base URL, browser projects, retries, reporter
├── package.json                  # Project metadata, dependencies, and ESM mode
└── package-lock.json             # Locked dependency versions
```

Playwright generates `test-results/`, `playwright-report/`, and `allure-results/` when tests run. The Allure HTML report is generated in `allure-report/`. These are output directories, not source files.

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

Run all tests in Chromium, Firefox, and WebKit:

```bash
npm test
```

Run the complete suite in only Chromium:

```bash
npm run test:chromium
```

Run a feature spec in Chromium:

```bash
npx playwright test tests/login.spec.js --project=chromium
npx playwright test tests/inventory.spec.js --project=chromium
npx playwright test tests/cart.spec.js --project=chromium
npx playwright test tests/product-details.spec.js --project=chromium
```

Run a single browser project:

```bash
npm run test:firefox
npm run test:webkit
```

The default base URL and public SauceDemo credentials can be overridden with `BASE_URL`, `SAUCE_USERNAME`, and `SAUCE_PASSWORD` environment variables.

Tests run headless by default. To show the browser window on macOS/Linux, run:

```bash
HEADLESS=false npm run test:chromium
```

In PowerShell, set the variable for the command like this:

```powershell
$env:HEADLESS="false"; npx playwright test tests/login.spec.js --project=chromium
```

The GitHub Actions workflow runs the complete test suite across all configured browser projects on pushes and pull requests.

## Debug tests and view reports

Open Playwright's interactive debugger in Chromium:

```bash
npm run test:debug -- tests/login.spec.js
```

After a test run, open the HTML report:

```bash
npm run test:report
```

Generate and open the Allure report:

```bash
npx allure generate allure-results --clean -o allure-report
npx allure open allure-report
```

GitHub Actions uploads the Allure report as an artifact and includes it at the `/allure/` path on GitHub Pages after a successful push to `master`.

## Framework conventions

- Each test receives an isolated Playwright `page` fixture.
- Authenticated feature suites log in in `beforeEach()` and wait for inventory cards before testing.
- Page objects keep page locators and reusable interactions; tests keep assertions.
- ESM imports and exports are used throughout the framework.
- `baseURL` is configured once, so page objects and tests use relative paths.
- Locator actions and web-first assertions use Playwright auto-waiting; avoid fixed sleeps.
