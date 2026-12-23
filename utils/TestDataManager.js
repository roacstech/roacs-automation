const fs = require('fs');
const path = require('path');
const testData = require('../tests/fixtures/testData');

const APP_DATA_PATH = path.resolve(process.cwd(), 'tests', 'fixtures', 'appTestData.json');

/**
 * Manages environment-aware test accounts and JSON-driven test data.
 * Environment variables (.env) always take precedence for sensitive credentials.
 */
class TestDataManager {
    /**
     * Loads the structured JSON data store from tests/fixtures/appTestData.json.
     * @returns {object}
     */
    static getAppTestData() {
        const raw = fs.readFileSync(APP_DATA_PATH, 'utf8');
        return JSON.parse(raw);
    }

    /**
     * Returns login credentials & MPIN (merging .env overrides with appTestData.json).
     * @returns {{ email: string, password: string, mpin: string, invalidEmail: string, wrongPassword: string }}
     */
    static getLoginData() {
        const json = this.getAppTestData().login || {};
        return {
            email: process.env.TEST_USER_EMAIL || json.email || testData.users.standard.email,
            password: process.env.TEST_USER_PASSWORD || json.password || testData.users.standard.password,
            mpin: process.env.TEST_USER_MPIN || json.mpin || '',
            invalidEmail: json.invalidEmail || testData.invalidInputs.invalidEmailFormat,
            wrongPassword: json.wrongPassword || testData.invalidInputs.wrongPassword,
        };
    }

    /**
     * Returns registration data from appTestData.json (generating a unique email when useUniqueEmail is true).
     * @returns {{ companyName: string, industry: string, email: string, password: string, confirmPassword: string, duplicateEmail: string }}
     */
    static getRegistrationData() {
        const reg = this.getAppTestData().registration || {};
        const suffix = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        const email = reg.useUniqueEmail
            ? `qa.signup.${suffix}@example.com`
            : reg.email || `qa.signup.${suffix}@example.com`;

        return {
            companyName: reg.companyName || 'ABC QA Test Pvt Ltd',
            industry: reg.industry || 'Power Plants',
            email,
            password: reg.password || 'QaTest@1234',
            confirmPassword: reg.confirmPassword || reg.password || 'QaTest@1234',
            duplicateEmail: process.env.TEST_DUPLICATE_EMAIL || reg.duplicateEmail || testData.users.duplicate.email,
        };
    }

    /**
     * Returns dashboard, reports, operations, and profile data from appTestData.json.
     * @returns {object}
     */
    static getDashboardData() {
        return this.getAppTestData().dashboard || {};
    }

    /**
     * Returns positive and negative format-validation cases from appTestData.json.
     * @returns {object}
     */
    static getValidationMatrix() {
        return this.getAppTestData().validationMatrix || {};
    }

    /**
     * Returns standard QA user credentials from environment or fixture defaults.
     * @returns {{ email: string, password: string, name: string }}
     */
    static getStandardUser() {
        const login = this.getLoginData();
        return {
            email: login.email,
            password: login.password,
            name: process.env.TEST_USER_NAME || testData.users.standard.name,
        };
    }

    /**
     * Returns an existing account email for duplicate registration tests.
     * @returns {string}
     */
    static getDuplicateEmail() {
        return process.env.TEST_DUPLICATE_EMAIL || testData.users.duplicate.email;
    }

    /**
     * Generates a unique QA user for isolated registration tests.
     * @returns {{ name: string, email: string, password: string }}
     */
    static generateUniqueUser() {
        const suffix = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        return {
            name: `QA User ${suffix}`,
            email: `qa.user.${suffix}@example.com`,
            password: process.env.TEST_USER_PASSWORD || testData.users.standard.password,
        };
    }

    /**
     * Returns invalid login/registration test cases from fixtures.
     * @returns {object}
     */
    static getInvalidInputs() {
        return testData.invalidInputs;
    }

    /**
     * Returns profile update test data.
     * @returns {{ updatedName: string, updatedBio: string, updatedPhone: string }}
     */
    static getProfileUpdateData() {
        const suffix = Math.floor(Math.random() * 10000);
        const jsonProfile = this.getDashboardData().profile || {};
        return {
            updatedName: jsonProfile.updatedName ? `${jsonProfile.updatedName} ${suffix}` : `QA Updated ${suffix}`,
            updatedBio: testData.profile.updatedBio,
            updatedPhone: jsonProfile.updatedPhone || testData.profile.updatedPhone,
        };
    }
}

module.exports = TestDataManager;
