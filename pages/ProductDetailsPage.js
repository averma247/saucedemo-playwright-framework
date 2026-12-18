class ProductDetailsPage {
  constructor(page) {
    this.page = page;
    this.productName = page.locator('[data-test="inventory-item-name"]');
    this.productDescription = page.locator('[data-test="inventory-item-desc"]');
    this.productPrice = page.locator('[data-test="inventory-item-price"]');
    this.backToProductsButton = page.locator('[data-test="back-to-products"]');
  }

  async backToProducts() {
    await this.backToProductsButton.click();
  }
}

export default ProductDetailsPage;
