# saucedemo-playwright-framework

## Phase 1: Login test

`pages/LoginPage.js` contains the SauceDemo login page locators and reusable navigation/login actions. The test in `tests/login.spec.js` uses this page object and keeps the login success assertion in the test.

Run the login test in Chromium:

```bash
npx playwright test tests/login.spec.js --project=chromium
```

Run tests with Playwright's interactive debugger:

```bash
npx playwright test tests/login.spec.js --project=chromium --debug
```