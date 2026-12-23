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
        emailInput: '(//android.widget.EditText)[1]',
        passwordInput: '(//android.widget.EditText)[2]',
        passwordToggle: '(//android.widget.EditText)[2]/following-sibling::android.view.View',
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
        screen: '~Safety Overview',
        welcomeBanner: '~Hi, ABC.pvt.ltd',
        homeTab: '~Dashboard',
        exploreTab: '~AI Insights',
        notificationsTab: '~Reports',
        profileTab: '~Profile',
        refreshButton: '~Refresh Dashboard',
        startInspectionButton: '~Swipe to Start Inspection',
        hamburgerMenuButton: '//android.widget.ScrollView/android.view.View[1]',
        profileIconButton: '//android.widget.ScrollView/android.view.View[3]',
        profileButton: '~Profile',
        logoutButton: '~Logout',
        logoutConfirmButton: '~logout-confirm-button',
        aiInsights: {
            header: '//*[contains(@content-desc, "AI Safety Insights")]',
            riskAssessment: '~AI Risk Assessment',
            executiveSummary: '~AI Executive Summary',
            days7: '~7 Days',
            days30: '~30 Days',
            days90: '~90 Days',
        },
        reports: {
            header: '//*[contains(@content-desc, "Safety Intelligence Hub")]',
            inspectionsTab: '~Inspections',
            findingsTab: '~Findings',
            capaTab: '~CAPA',
            quickActions: '~Quick Actions',
            customDateRange: '~Select Custom Date Range',
        },
        menu: {
            mining: '~Mining',
            equipments: '~Equipments',
            employeeDirectory: '~Employee Directory',
            branchesAndPlants: '~Branches & Plants',
            mpin: '~MPIN',
            changeMpin: '~Change MPIN',
            fingerprint: '~Fingerprint',
            profile: '~Profile',
        },
        inspection: {
            selectTypeHeader: '~Select Inspection Type',
            walkInOption: '//*[contains(@content-desc, "Walk-in Inspection")]',
            scheduleOption: '//*[contains(@content-desc, "Schedule Inspection")]',
            checklistSourceHeader: '~Select Checklist Source',
            recommendedLibrary: '//*[contains(@content-desc, "Recommended Library")]',
            quickCreateAI: '//*[contains(@content-desc, "Quick Create")]',
            newChecklistHeader: '~New Checklist',
            checklistTitleInput: '(//android.widget.EditText)[1]',
            checklistDescInput: '(//android.widget.EditText)[2]',
            inspectionCategory: '//*[contains(@content-desc, "Inspection Category")]',
            workActivity: '//*[contains(@content-desc, "Work Activity")]',
        },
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
