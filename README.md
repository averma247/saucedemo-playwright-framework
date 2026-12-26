# SauceDemo Playwright Test Framework

[![Playwright Tests](https://github.com/averma247/saucedemo-playwright-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/averma247/saucedemo-playwright-framework/actions/workflows/playwright.yml)
[![Playwright](https://img.shields.io/badge/Playwright-1.66.0-45ba4b?logo=playwright&logoColor=white)](https://playwright.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

A JavaScript end-to-end test automation framework for [SauceDemo](https://www.saucedemo.com/) using Playwright Test and the Page Object Model (POM). The framework covers authentication, inventory, sorting, cart, and product-detail workflows across Chromium, Firefox, and WebKit.

**Repository:** [github.com/averma247/saucedemo-playwright-framework](https://github.com/averma247/saucedemo-playwright-framework)

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Test Coverage](#test-coverage)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Running Tests](#running-tests)
- [Configuration](#configuration)
- [Page Object Model Architecture](#page-object-model-architecture)
- [Reporting](#reporting)
- [GitHub Actions CI/CD](#github-actions-cicd)
- [GitHub Pages Reports](#github-pages-reports)
- [Automated Email Notifications](#automated-email-notifications)
- [Framework Best Practices](#framework-best-practices)
- [Future Enhancements](#future-enhancements)
- [Author](#author)

## Project Overview

This repository demonstrates maintainable browser automation with Playwright Test, ECMAScript modules (ESM), shared test data, reusable page objects, and web-first assertions. It runs the complete suite on three desktop browser engines and produces HTML, JUnit XML, and Allure reports.

## Key Features

- Cross-browser automation for Chromium, Firefox, and WebKit
- Page Object Model for locators and reusable interactions
- Shared standard-user login and centralized test data
- Web-first Playwright assertions with automatic waiting
- Copilot custom agents for architecture, mentoring, and QA review
- Parallel test execution locally; one worker and up to two retries in CI
- Login, logout, and unauthenticated inventory-access coverage
- Cart add/remove, empty-cart, continue-shopping, and post-checkout cart-reset scenarios
- Product-detail validation and add/remove cart interactions
- Playwright HTML, JUnit XML, and Allure reporting
- GitHub Actions workflow for push and pull request validation
- GitHub Pages deployment for Playwright and Allure reports
- Optional Gmail email notification for `master` branch executions
- Trace collection on the first CI retry
- Configurable base URL and credentials through environment variables
- Automatic screenshots for failed tests

## Technology Stack

| Category | Technology |
| --- | --- |
| Test framework | [Playwright Test](https://playwright.dev/) |
| Language | JavaScript (ESM) |
| Module mode | Node.js `"type": "module"` |
| Browsers | Chromium, Firefox, WebKit |
| Assertions | `@playwright/test` expect API |
| HTML reporting | Playwright HTML Reporter |
| CI reporting | JUnit XML Reporter |
| Rich reporting | Allure Playwright Reporter |
| CI/CD | GitHub Actions |
| Hosting | GitHub Pages |
| Email | Gmail SMTP through `dawidd6/action-send-mail` |

## Test Coverage

| Suite | Scope | Test count |
| --- | --- | ---: |
| Login | Successful login, locked/invalid users, missing fields, whitespace, and case sensitivity | 12 |
| Inventory | Product display and ordering, sorting, logout, and unauthenticated access | 8 |
| Cart and checkout | Empty cart, cart contents and removal, continue shopping, checkout validation/totals/cancellation, and successful order completion with cart reset | 18 |
| Product details | Details and return navigation for all six products, plus product-detail cart add/remove | 7 |

The suite contains **45 scenarios per browser project** (**135 browser-specific test executions** across Chromium, Firefox, and WebKit).

## Project Structure

```text
saucedemo-playwright-framework/
├── .github/
│   ├── agents/
│   │   ├── playwright-architect.agent.md
│   │   ├── playwright-mentor.agent.md
│   │   └── playwright-qa-reviewer.agent.md
│   └── workflows/
│       └── playwright.yml
├── pages/
│   ├── CartPage.js
│   ├── CheckoutPage.js
│   ├── InventoryPage.js
│   ├── LoginPage.js
│   └── ProductDetailsPage.js
├── tests/
│   ├── helpers/
│   │   └── loginAsStandardUser.js
│   ├── test-data/
│   │   ├── credentials.js
│   │   └── products.js
│   ├── cart.spec.js
│   ├── inventory.spec.js
│   ├── login.spec.js
│   └── product-details.spec.js
├── .gitignore
├── package-lock.json
├── package.json
└── playwright.config.js
```

Test and report outputs are generated separately from the source tree:

| Output path | Contents |
| --- | --- |
| `playwright-report/` | Playwright HTML report |
| `test-results/` | JUnit XML and Playwright test artifacts, including failure screenshots and traces |
| `allure-results/` | Raw Allure results |
| `allure-report/` | Generated Allure HTML report |

## Installation

### Prerequisites

- Node.js 20 or later
- npm
- Git

### Setup

```bash
git clone https://github.com/averma247/saucedemo-playwright-framework.git
cd saucedemo-playwright-framework
npm ci
npx playwright install --with-deps
```

For a local environment where browser system dependencies are already installed:

```bash
npx playwright install
```

## Running Tests

All scripts below are defined in `package.json`.

| Purpose | Command |
| --- | --- |
| Run all tests in Chromium, Firefox, and WebKit | `npm test` |
| Run Chromium tests | `npm run test:chromium` |
| Run Firefox tests | `npm run test:firefox` |
| Run WebKit tests | `npm run test:webkit` |
| Open Playwright debugger for Chromium | `npm run test:debug -- tests/login.spec.js` |
| Open the Playwright HTML report | `npm run test:report` |

### Run a Specific Spec

```bash
npx playwright test tests/login.spec.js --project=chromium
npx playwright test tests/inventory.spec.js --project=chromium
npx playwright test tests/cart.spec.js --project=chromium
npx playwright test tests/product-details.spec.js --project=chromium
```

## Configuration

The following environment variables are supported:

| Variable | Default | Purpose |
| --- | --- | --- |
| `BASE_URL` | `https://www.saucedemo.com` | Application under test |
| `SAUCE_USERNAME` | `standard_user` | Standard-user login |
| `SAUCE_PASSWORD` | `secret_sauce` | Standard-user password |
| `HEADLESS` | `true` | Set to `false` to launch a visible browser |
| `CI` | Not set locally | Enables CI retries and single-worker execution |

For local runs, these values can be set in a project-root `.env` file. It is loaded through `dotenv` and ignored by Git:

```env
BASE_URL=https://www.saucedemo.com
SAUCE_USERNAME=standard_user
SAUCE_PASSWORD=secret_sauce
HEADLESS=true
```

The demo credentials above are public SauceDemo credentials. Do not put private credentials or tokens in a committed file. GitHub Actions should use repository secrets and variables instead of a local `.env` file.

The current workflow does not map `SAUCE_USERNAME`, `SAUCE_PASSWORD`, `BASE_URL`, or `HEADLESS` from GitHub settings into the test job. CI therefore uses the framework defaults unless the workflow is configured to pass custom values. Use GitHub Actions secrets for private credentials and variables for non-sensitive configuration; never commit them in `.env`.

Playwright captures screenshots automatically only when a test fails. Screenshots are included in Playwright test artifacts and uploaded with the `test-results` artifact in CI.

Example:

```bash
BASE_URL=https://www.saucedemo.com \
SAUCE_USERNAME=standard_user \
SAUCE_PASSWORD=secret_sauce \
npm run test:chromium
```

Run a visible Chromium browser:

```bash
HEADLESS=false npm run test:chromium
```

## Page Object Model Architecture

Page objects encapsulate SauceDemo locators and interactions while spec files retain scenario setup and assertions.

| Page object | Responsibility |
| --- | --- |
| `LoginPage` | Login inputs, login button, error message, and navigation |
| `InventoryPage` | Inventory items, sorting, product actions, cart navigation, and logout |
| `CartPage` | Cart items, product lookup, prices, quantities, removal, and cart navigation |
| `CheckoutPage` | Checkout information, validation, order summary, and order completion |
| `ProductDetailsPage` | Product-scoped name, description, price, cart actions, and return-to-inventory navigation |

Shared setup is available through `loginAsStandardUser()`. Product names and prices are centralized in `tests/test-data/products.js`, while standard-user credentials are defined in `tests/test-data/credentials.js`.

```text
Spec file
   │
   ├── Creates page object
   ├── Calls page-object actions
   └── Uses Playwright assertions

Page object
   │
   ├── Defines locators
   └── Encapsulates interactions
```

## Reporting

`playwright.config.js` enables all three reporters concurrently.

### Playwright HTML Report

```bash
npm run test:report
```

The report is generated in `playwright-report/`.

### JUnit XML Report

JUnit output is written to `test-results/results.xml`. GitHub Actions parses this file to publish test counts and a JUnit test report.

### Allure Report

Generate and open the Allure HTML report locally:

```bash
npx allure generate allure-results --clean -o allure-report
npx allure open allure-report
```

Raw Allure results are stored in `allure-results/`. The generated HTML report is stored in `allure-report/`.

## GitHub Actions CI/CD

The workflow in [`.github/workflows/playwright.yml`](.github/workflows/playwright.yml) is triggered by:

- Pushes to `master`
- Pull requests targeting `master`

The `test` job runs on Ubuntu 24.04 and:

1. Checks out the repository
2. Sets up Node.js 20
3. Installs npm dependencies with `npm ci`
4. Installs Playwright browsers and system dependencies
5. Runs the complete Playwright suite
6. Reads test counts from JUnit XML
7. Generates Allure HTML with Java 17 when Allure results exist
8. Publishes JUnit results with `dorny/test-reporter`
9. Uploads Playwright, JUnit/test-result, and Allure artifacts

In CI, tests use one worker, fail on committed `test.only` usage, and retry twice before final failure. Traces are retained on the first retry.

The workflow summarizes totals from the JUnit XML and uploads Playwright HTML, test-result, and Allure artifacts when available. Artifact retention is 30 days.

## GitHub Pages Reports

On pushes to `master`, the workflow deploys available generated reports to GitHub Pages unless the run is cancelled. Deployment is not limited to successful test runs, so reports can still be published when tests fail. Pull request runs upload artifacts but do not deploy Pages reports.

| Report | URL |
| --- | --- |
| Playwright HTML | [https://averma247.github.io/saucedemo-playwright-framework/](https://averma247.github.io/saucedemo-playwright-framework/) |
| Allure HTML | [https://averma247.github.io/saucedemo-playwright-framework/allure/](https://averma247.github.io/saucedemo-playwright-framework/allure/) |

Each report is included only when its generated HTML is available.

## Automated Email Notifications

The workflow sends an HTML and plain-text execution summary after non-cancelled pushes to `master`, including when the tests fail. It uses Gmail SMTP on port `587` and includes test counts, pass/fail status, available report links, and the Actions run link. If required email settings are missing, notification is skipped with a workflow warning.

Configure repository secrets and variables:

| GitHub setting | Name | Purpose |
| --- | --- | --- |
| Actions secret | `EMAIL_USERNAME` | Gmail account used as sender |
| Actions secret | `EMAIL_PASSWORD` | Gmail app password |
| Actions variable | `RECIPIENT_EMAIL` | Recipient email address |

If any value is missing, the workflow logs a warning and skips email delivery. Notification secrets and variables must be configured under **Repository Settings > Secrets and variables > Actions**.

## Framework Best Practices

- Keep locators and interactions inside page objects.
- Keep scenario setup and assertions in spec files.
- Use shared helpers for repeated setup flows.
- Use centralized test data for credentials and product values.
- Use web-first assertions instead of fixed waits.
- Prefer role and test locators with exact names where appropriate.
- Let Playwright fixtures provide isolated browser contexts.
- Keep `baseURL` and browser configuration centralized.
- Run targeted specs locally before running the complete suite.
- Review Playwright traces for first-retry failures.
- Avoid checking generated report directories into source control.

## Future Enhancements

Potential additions that are not yet implemented:

- Mobile viewport projects
- Microsoft Edge and branded Chrome projects
- Visual regression testing
- API test coverage
- Test tagging and environment-specific test profiles
- Slack or Microsoft Teams notifications
- Additional checkout and account-flow coverage

## Author

**Ajay Verma**

- GitHub: [https://github.com/averma247](https://github.com/averma247)
