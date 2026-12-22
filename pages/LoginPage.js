const BasePage = require('./BasePage');
const Locators = require('../config/locators');

/**
 * Page Object for the Flutter Login Screen.
 */
class LoginPage extends BasePage {
    get selectors() {
        return Locators.login;
    }

    async waitForScreenLoaded() {
        await this.verifyElementDisplayed(this.selectors.screen);
    }

    async enterEmail(email) {
        await this.enterText(this.selectors.emailInput, email);
    }

    async enterPassword(password) {
        await this.enterText(this.selectors.passwordInput, password, {
            isSensitive: true,
            hideKeyboardAfter: true,
        });
    }

    async tapLoginButton() {
        await this.clickElement(this.selectors.loginButton);
    }

    async togglePasswordVisibility() {
        await this.clickElement(this.selectors.passwordToggle);
    }

    async isPasswordMasked() {
        const element = await this.waitForElement(this.selectors.passwordInput);
        if (driver.isAndroid) {
            const passwordAttr = await element.getAttribute('password');
            return passwordAttr === 'true';
        }
        const elementType = await element.getAttribute('type');
        return elementType === 'XCUIElementTypeSecureTextField';
    }

    async tapForgotPassword() {
        await this.clickElement(this.selectors.forgotPasswordButton);
    }

    async navigateToRegister() {
        await this.clickElement(this.selectors.registerLink);
    }

    /**
     * Performs full login flow with email and password.
     * @param {string} email
     * @param {string} password
     */
    async login(email, password) {
        await this.waitForScreenLoaded();
        if (email !== undefined && email !== null) {
            await this.enterEmail(email);
        }
        if (password !== undefined && password !== null) {
            await this.enterPassword(password);
        }
        await this.tapLoginButton();
    }

    async getErrorMessage() {
        return this.getElementText(this.selectors.errorMessage);
    }

    async getEmailErrorMessage() {
        return this.getElementText(this.selectors.emailError);
    }

    async getPasswordErrorMessage() {
        return this.getElementText(this.selectors.passwordError);
    }

    async verifyDashboardLoaded() {
        await this.verifyElementDisplayed(Locators.dashboard.screen);
    }
}

module.exports = new LoginPage();
