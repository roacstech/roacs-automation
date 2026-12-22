/**
 * Centralized test data fixtures.
 * Credentials should be overridden via environment variables (.env) in CI/CD.
 */
module.exports = {
    users: {
        standard: {
            name: 'QA Standard User',
            email: 'qa.standard@example.com',
            password: 'TestPassword123!',
        },
        duplicate: {
            email: 'qa.existing@example.com',
        },
    },
    invalidInputs: {
        invalidEmailFormat: 'not-a-valid-email',
        wrongPassword: 'WrongPassword999!',
        nonExistentEmail: 'nonexistent.qa.user@example.com',
        shortPassword: '123',
        mismatchedPassword: 'DifferentPassword123!',
    },
    profile: {
        updatedBio: 'Automated QA profile update via Appium & WebdriverIO.',
        updatedPhone: '+15550199283',
    },
    expectedMessages: {
        invalidCredentials: 'Invalid',
        emptyEmail: 'email',
        emptyPassword: 'password',
        invalidEmailFormat: 'valid email',
        requiredField: 'required',
        passwordMismatch: 'match',
        duplicateAccount: 'already',
    },
};
