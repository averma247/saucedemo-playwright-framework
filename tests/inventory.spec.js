import { test, expect } from '@playwright/test';
import LoginPage from '../pages/LoginPage.js';
import InventoryPage from '../pages/InventoryPage.js';
import CartPage from '../pages/CartPage.js';
import ProductDetailsPage from '../pages/ProductDetailsPage.js';

test.describe('Authenticated inventory scenarios', () => {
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

  test('Verify all products are displayed', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await expect(inventoryPage.inventoryItems).toHaveCount(6);

    const productNames = await inventoryPage.getProductNames();
    expect(productNames).toEqual([
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light',
      'Sauce Labs Bolt T-Shirt',
      'Sauce Labs Fleece Jacket',
      'Sauce Labs Onesie',
      'Test.allTheThings() T-Shirt (Red)',
    ]);
  });

  test('Verify cart is empty initially', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await expect(inventoryPage.cartBadge).toHaveCount(0);
    await expect(
      inventoryPage.getProduct('Sauce Labs Backpack')
        .getByRole('button', { name: 'Add to cart' }),
    ).toBeVisible();
  });

  test('Add a product to cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.addProduct('Sauce Labs Backpack');

    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(
      inventoryPage.getProduct('Sauce Labs Backpack')
        .getByRole('button', { name: 'Remove' }),
    ).toBeVisible();
  });

  test('Add multiple different products to cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.addProduct('Sauce Labs Backpack');
    await inventoryPage.addProduct('Sauce Labs Bike Light');

    await expect(inventoryPage.cartBadge).toHaveText('2');
    await expect(
      inventoryPage.getProduct('Sauce Labs Backpack')
        .getByRole('button', { name: 'Remove' }),
    ).toBeVisible();
    await expect(
      inventoryPage.getProduct('Sauce Labs Bike Light')
        .getByRole('button', { name: 'Remove' }),
    ).toBeVisible();
  });

  test('Remove one product while keeping another in the cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.addProduct('Sauce Labs Backpack');
    await inventoryPage.addProduct('Sauce Labs Bike Light');
    await inventoryPage.removeProduct('Sauce Labs Backpack');

    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(
      inventoryPage.getProduct('Sauce Labs Backpack')
        .getByRole('button', { name: 'Add to cart' }),
    ).toBeVisible();
    await expect(
      inventoryPage.getProduct('Sauce Labs Bike Light')
        .getByRole('button', { name: 'Remove' }),
    ).toBeVisible();
  });

  test('Add the last product in the inventory to cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.addProduct('Test.allTheThings() T-Shirt (Red)');

    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(
      inventoryPage.getProduct('Test.allTheThings() T-Shirt (Red)')
        .getByRole('button', { name: 'Remove' }),
    ).toBeVisible();
  });

  test('Add and remove all products from the cart', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await expect(inventoryPage.inventoryItems).toHaveCount(6);
    const productNames = await inventoryPage.getProductNames();

    for (const productName of productNames) {
      await inventoryPage.addProduct(productName);
    }

    await expect(inventoryPage.cartBadge).toHaveText('6');

    for (const productName of productNames) {
      await inventoryPage.removeProduct(productName);
    }

    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });

  test('Verify products and quantities on the cart page', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await inventoryPage.addProduct('Sauce Labs Backpack');
    await inventoryPage.addProduct('Sauce Labs Bike Light');
    await inventoryPage.openCart();

    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.cartItems).toHaveCount(2);
    await expect(cartPage.getProductQuantity('Sauce Labs Backpack')).toHaveText('1');
    await expect(cartPage.getProductQuantity('Sauce Labs Bike Light')).toHaveText('1');

    const productNames = await cartPage.getProductNames();
    expect(productNames).toEqual(['Sauce Labs Backpack', 'Sauce Labs Bike Light']);
  });

  test('View product details and return to inventory', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const productDetailsPage = new ProductDetailsPage(page);

    await inventoryPage.openProduct('Sauce Labs Backpack');

    await expect(page).toHaveURL(/inventory-item\.html/);
    await expect(productDetailsPage.backToProductsButton).toBeVisible();
    await expect(productDetailsPage.productName).toHaveText('Sauce Labs Backpack');
    await expect(productDetailsPage.productDescription).toBeVisible();
    await expect(productDetailsPage.productPrice).toHaveText('$29.99');

    await productDetailsPage.backToProducts();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.pageTitle).toHaveText('Products');
  });

  test('Verify products are sorted alphabetically by default', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    const productNames = await inventoryPage.getProductNames();
    expect(productNames).toEqual([
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light',
      'Sauce Labs Bolt T-Shirt',
      'Sauce Labs Fleece Jacket',
      'Sauce Labs Onesie',
      'Test.allTheThings() T-Shirt (Red)',
    ]);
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
});

test('Redirect unauthenticated users away from the inventory page', async ({ page }) => {
  await page.goto('https://www.saucedemo.com/inventory.html');

  await expect(page).toHaveURL(/saucedemo\.com\/$/);
  await expect(page.locator('#login-button')).toBeVisible();
});
