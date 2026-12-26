class ProductDetailsPage {
  constructor(page) {
    this.page = page;
    this.productItems = page.locator('[data-test="inventory-item"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.backToProductsButton = page.locator('[data-test="back-to-products"]');
  }

  getProduct(name) {
    return this.productItems.filter({
      has: this.page.getByText(name, { exact: true }),
    });
  }

  getProductName(name) {
    return this.getProduct(name).locator('[data-test="inventory-item-name"]');
  }

  getProductDescription(name) {
    return this.getProduct(name).locator('[data-test="inventory-item-desc"]');
  }

  getProductPrice(name) {
    return this.getProduct(name).locator('[data-test="inventory-item-price"]');
  }

  async addToCart(name) {
    await this.getProduct(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeFromCart(name) {
    await this.getProduct(name).getByRole('button', { name: 'Remove' }).click();
  }

  async backToProducts() {
    await this.backToProductsButton.click();
  }
}

export default ProductDetailsPage;
