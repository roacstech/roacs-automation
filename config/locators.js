/**
 * Centralized Accessibility Identifier Registry for Flutter Applications.
 *
 * IMPORTANT:
 * - On Android (UiAutomator2), WebdriverIO's `~<id>` selector maps to `content-desc`
 *   (exposed by Flutter's `Semantics(label: ...)` or `Semantics(identifier: ...)`).
 * - On iOS (XCUITest), WebdriverIO's `~<id>` selector maps to `accessibilityIdentifier`
 *   / `accessibilityLabel`.
 * - Flutter `Key('...')` values do NOT automatically become native accessibility
 *   identifiers. Flutter developers must wrap interactive widgets in `Semantics`.
 *
 * Update identifiers here when adapting this framework to a new Flutter application.
 */
const Locators = {
    login: {
        screen: '~Optimised Safety Inspections with AI',
        emailInput: '//android.widget.EditText[@hint="Email *"]',
        passwordInput: '//android.widget.EditText[@hint="Password *"]',
        passwordToggle: '//android.widget.EditText[@hint="Password *"]/following-sibling::android.view.View',
        loginButton: '~Login',
        forgotPasswordButton: '~Forgot Password?',
        registerLink: '~Sign Up',
        errorMessage: '~login-error',
        emailError: '~login-email-error',
        passwordError: '~login-password-error',
    },
    register: {
        screen: '~register-screen',
        nameInput: '~register-name',
        emailInput: '~register-email',
        passwordInput: '~register-password',
        confirmPasswordInput: '~register-confirm-password',
        registerButton: '~register-button',
        loginLink: '~register-login-link',
        errorMessage: '~register-error',
        successMessage: '~register-success',
    },
    dashboard: {
        screen: '~dashboard-screen',
        welcomeBanner: '~dashboard-welcome',
        homeTab: '~nav-home-tab',
        exploreTab: '~nav-explore-tab',
        notificationsTab: '~nav-notifications-tab',
        profileTab: '~nav-profile-tab',
        profileButton: '~dashboard-profile-button',
        logoutButton: '~dashboard-logout-button',
        logoutConfirmButton: '~logout-confirm-button',
    },
    profile: {
        screen: '~profile-screen',
        userNameText: '~profile-name-text',
        userEmailText: '~profile-email-text',
        userBioText: '~profile-bio-text',
        editButton: '~profile-edit-button',
        nameInput: '~profile-name-input',
        bioInput: '~profile-bio-input',
        phoneInput: '~profile-phone-input',
        saveButton: '~profile-save-button',
        cancelButton: '~profile-cancel-button',
        updateSuccessMessage: '~profile-update-success',
    },
};

module.exports = Locators;
