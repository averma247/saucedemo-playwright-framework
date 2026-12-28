import { test, expect } from '@playwright/test';
import LoginPage from '../pages/LoginPage.js';
import { STANDARD_USER } from './test-data/credentials.js';

const INVALID_CREDENTIALS_MESSAGE =
  'Epic sadface: Username and password do not match any user in this service';

test.beforeEach(async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
});

test('Verify successful login', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login(STANDARD_USER.username, STANDARD_USER.password);

  await expect(page).toHaveURL(/inventory.html/);
});

test('Verify locked out user cannot login', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login('locked_out_user', 'secret_sauce');

  await expect(loginPage.errorMessage).toHaveText(
    'Epic sadface: Sorry, this user has been locked out.',
  );
  await expect(page).toHaveURL(/saucedemo\.com\/$/);
});

test('Verify invalid username and password show an error', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login('invalid_user', 'invalid_password');

  await expect(loginPage.errorMessage).toHaveText(INVALID_CREDENTIALS_MESSAGE);
});

test('Verify invalid username with valid password is rejected', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login('invalid_user', 'secret_sauce');

  await expect(loginPage.errorMessage).toHaveText(INVALID_CREDENTIALS_MESSAGE);
});

test('Verify valid username with invalid password is rejected', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login(STANDARD_USER.username, 'invalid_password');

  await expect(loginPage.errorMessage).toHaveText(INVALID_CREDENTIALS_MESSAGE);
});

test('Verify username is required', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login('', 'secret_sauce');

  await expect(loginPage.errorMessage).toHaveText(
    'Epic sadface: Username is required',
  );
});

test('Verify password is required', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login(STANDARD_USER.username, '');

  await expect(loginPage.errorMessage).toHaveText(
    'Epic sadface: Password is required',
  );
});

test('Verify both fields empty report the username requirement first', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login('', '');

  await expect(loginPage.errorMessage).toHaveText(
    'Epic sadface: Username is required',
  );
});

test('Verify whitespace-only username is rejected', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login('   ', 'secret_sauce');

  await expect(loginPage.errorMessage).toHaveText(INVALID_CREDENTIALS_MESSAGE);
});

test('Verify whitespace-only password is rejected', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login(STANDARD_USER.username, '   ');

  await expect(loginPage.errorMessage).toHaveText(INVALID_CREDENTIALS_MESSAGE);
});

test('Verify credentials are case-sensitive', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login(STANDARD_USER.username.toUpperCase(), STANDARD_USER.password);

  await expect(loginPage.errorMessage).toHaveText(INVALID_CREDENTIALS_MESSAGE);
});

test('Verify a one-character username and password are rejected', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.login('a', 'a');

  await expect(loginPage.errorMessage).toHaveText(INVALID_CREDENTIALS_MESSAGE);
});