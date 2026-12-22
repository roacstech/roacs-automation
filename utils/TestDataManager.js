const testData = require('../tests/fixtures/testData');

/**
 * Manages environment-aware test accounts and dynamic test data generation.
 * Never exposes hardcoded production credentials.
 */
class TestDataManager {
    /**
     * Returns standard QA user credentials from environment or fixture defaults.
     * @returns {{ email: string, password: string, name: string }}
     */
    static getStandardUser() {
        return {
            email: process.env.TEST_USER_EMAIL || testData.users.standard.email,
            password: process.env.TEST_USER_PASSWORD || testData.users.standard.password,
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
        return {
            updatedName: `QA Updated ${suffix}`,
            updatedBio: testData.profile.updatedBio,
            updatedPhone: testData.profile.updatedPhone,
        };
    }
}

module.exports = TestDataManager;
