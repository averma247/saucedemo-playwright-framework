class InventoryPage {
  constructor(page) {
    this.page = page;
    this.pageTitle = page.locator('[data-test="title"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.menuButton = page.locator('#react-burger-menu-btn');
    this.logoutLink = page.locator('[data-test="logout-sidebar-link"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
  }

  getProduct(name) {
    return this.inventoryItems.filter({
      has: this.page.getByText(name, { exact: true }),
    });
  }

  async getProductNames() {
    return this.inventoryItems.locator('[data-test="inventory-item-name"]').allTextContents();
  }

  async getProductPrices() {
    return this.inventoryItems.locator('[data-test="inventory-item-price"]').allTextContents();
  }

  async openProduct(name) {
    await this.getProduct(name).getByText(name, { exact: true }).click();
  }

  async addProduct(name) {
    await this.getProduct(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeProduct(name) {
    await this.getProduct(name).getByRole('button', { name: 'Remove' }).click();
  }

  async sortBy(value) {
    await this.sortDropdown.selectOption(value);
  }

  async openCart() {
    await this.cartLink.click();
  }

  async logout() {
    await this.menuButton.click();
    await this.logoutLink.click();
  }
}

export default InventoryPage;
