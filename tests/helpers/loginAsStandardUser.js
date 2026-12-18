import LoginPage from '../../pages/LoginPage.js';
import { STANDARD_USER } from '../test-data/credentials.js';

export async function loginAsStandardUser(page) {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login(STANDARD_USER.username, STANDARD_USER.password);
}
