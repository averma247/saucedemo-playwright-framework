import { test, expect } from '@playwright/test';
import InventoryPage from '../pages/InventoryPage.js';
import ProductDetailsPage from '../pages/ProductDetailsPage.js';
import { loginAsStandardUser } from './helpers/loginAsStandardUser.js';
import { ALL_PRODUCT_NAMES, PRODUCT_DETAILS, PRODUCTS } from './test-data/products.js';

test.describe('Product details scenarios', () => {
  test.beforeEach(async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await loginAsStandardUser(page);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.inventoryItems).toHaveCount(ALL_PRODUCT_NAMES.length);
  });

  for (const { name, price } of PRODUCT_DETAILS) {
    test(`View ${name} details and return to inventory`, async ({ page }) => {
      const inventoryPage = new InventoryPage(page);
      const productDetailsPage = new ProductDetailsPage(page);

      await inventoryPage.openProduct(name);

      await expect(page).toHaveURL(/inventory-item\.html/);
      await expect(productDetailsPage.backToProductsButton).toBeVisible();
      await expect(productDetailsPage.getProductName(name)).toHaveText(name);
      await expect(productDetailsPage.getProductDescription(name)).toHaveText(/\S+/);
      await expect(productDetailsPage.getProductPrice(name)).toHaveText(price);

      await productDetailsPage.backToProducts();

      await expect(page).toHaveURL(/inventory\.html/);
      await expect(inventoryPage.pageTitle).toHaveText('Products');
    });
  }

  test('Add and remove a product from the product details page', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const productDetailsPage = new ProductDetailsPage(page);

    await inventoryPage.openProduct(PRODUCTS.BACKPACK);

    await expect(page).toHaveURL(/inventory-item\.html/);
    await productDetailsPage.addToCart(PRODUCTS.BACKPACK);

    await expect(productDetailsPage.cartBadge).toHaveText('1');
    await expect(
      productDetailsPage.getProduct(PRODUCTS.BACKPACK)
        .getByRole('button', { name: 'Remove' }),
    ).toBeVisible();

    await productDetailsPage.removeFromCart(PRODUCTS.BACKPACK);

    await expect(productDetailsPage.cartBadge).toHaveCount(0);
    await expect(
      productDetailsPage.getProduct(PRODUCTS.BACKPACK)
        .getByRole('button', { name: 'Add to cart' }),
    ).toBeVisible();
  });
});
