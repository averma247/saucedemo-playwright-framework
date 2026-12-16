import { test, expect } from '@playwright/test';
import LoginPage from '../pages/LoginPage.js';
import InventoryPage from '../pages/InventoryPage.js';

test.beforeEach(async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');

  await expect(page).toHaveURL(/inventory\.html/);
});

test('Verify inventory page after login', async ({ page }) => {
  const inventoryPage = new InventoryPage(page);

  await expect(inventoryPage.pageTitle).toHaveText('Products');
  await expect(page).toHaveURL(/inventory\.html/);
});

test('Verify products are displayed', async ({ page }) => {
  const inventoryPage = new InventoryPage(page);

  await expect(inventoryPage.inventoryItems).toHaveCount(6);

  const productNames = await inventoryPage.getProductNames();
  expect(productNames).toContain('Sauce Labs Backpack');
  expect(productNames).toContain('Sauce Labs Bike Light');
  expect(productNames).toContain('Sauce Labs Bolt T-Shirt');
});

test('Add a product to cart', async ({ page }) => {
  const inventoryPage = new InventoryPage(page);

  await inventoryPage.addProduct('Sauce Labs Backpack');

  await expect(inventoryPage.cartBadge).toHaveText('1');
  await expect(inventoryPage.getProduct('Sauce Labs Backpack').getByRole('button', { name: 'Remove' }))
    .toBeVisible();
});

test('Remove a product from cart', async ({ page }) => {
  const inventoryPage = new InventoryPage(page);

  await inventoryPage.addProduct('Sauce Labs Backpack');
  await inventoryPage.removeProduct('Sauce Labs Backpack');

  await expect(inventoryPage.cartBadge).toHaveCount(0);
  await expect(inventoryPage.getProduct('Sauce Labs Backpack').getByRole('button', { name: 'Add to cart' }))
    .toBeVisible();
});

test('Sort products by price low to high', async ({ page }) => {
  const inventoryPage = new InventoryPage(page);

  await inventoryPage.sortBy('lohi');

  const prices = await inventoryPage.getProductPrices();
  expect(prices).toEqual([
    '$7.99',
    '$9.99',
    '$15.99',
    '$15.99',
    '$29.99',
    '$49.99',
  ]);
});

test('Sort products by price high to low', async ({ page }) => {
  const inventoryPage = new InventoryPage(page);

  await inventoryPage.sortBy('hilo');

  const prices = await inventoryPage.getProductPrices();
  expect(prices).toEqual([
    '$49.99',
    '$29.99',
    '$15.99',
    '$15.99',
    '$9.99',
    '$7.99',
  ]);
});

test('Sort products alphabetically A to Z', async ({ page }) => {
  const inventoryPage = new InventoryPage(page);

  await inventoryPage.sortBy('az');

  const names = await inventoryPage.getProductNames();
  expect(names).toEqual([
    'Sauce Labs Backpack',
    'Sauce Labs Bike Light',
    'Sauce Labs Bolt T-Shirt',
    'Sauce Labs Fleece Jacket',
    'Sauce Labs Onesie',
    'Test.allTheThings() T-Shirt (Red)',
  ]);
});

test('Sort products alphabetically Z to A', async ({ page }) => {
  const inventoryPage = new InventoryPage(page);

  await inventoryPage.sortBy('za');

  const names = await inventoryPage.getProductNames();
  expect(names).toEqual([
    'Test.allTheThings() T-Shirt (Red)',
    'Sauce Labs Onesie',
    'Sauce Labs Fleece Jacket',
    'Sauce Labs Bolt T-Shirt',
    'Sauce Labs Bike Light',
    'Sauce Labs Backpack',
  ]);
});
