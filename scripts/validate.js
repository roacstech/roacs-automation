const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = process.cwd();
const TARGET_DIRS = ['config', 'helpers', 'pages', 'tests', 'utils', 'scripts'];
const ROOT_FILES = ['wdio.android.conf.js', 'wdio.ios.conf.js'];

function collectJsFiles(dir) {
    const fullDir = path.join(ROOT, dir);
    if (!fs.existsSync(fullDir)) return [];
    let results = [];
    for (const entry of fs.readdirSync(fullDir, { withFileTypes: true })) {
        const fullPath = path.join(fullDir, entry.name);
        if (entry.isDirectory()) {
            results = results.concat(collectJsFiles(path.join(dir, entry.name)));
        } else if (entry.name.endsWith('.js')) {
            results.push(fullPath);
        }
    }
    return results;
}

function main() {
    const files = [...ROOT_FILES.map((f) => path.join(ROOT, f))];
    for (const dir of TARGET_DIRS) {
        files.push(...collectJsFiles(dir));
    }

    console.log(`Validating JavaScript syntax for ${files.length} files...`);
    for (const file of files) {
        execSync(`node --check "${file}"`, { stdio: 'inherit' });
    }

    console.log('Validating WebdriverIO configuration files...');
    const androidConf = require(path.join(ROOT, 'wdio.android.conf.js')).config;
    const iosConf = require(path.join(ROOT, 'wdio.ios.conf.js')).config;

    if (!androidConf.capabilities || androidConf.capabilities[0].platformName !== 'Android') {
        throw new Error('Invalid Android WDIO configuration');
    }
    if (!iosConf.capabilities || iosConf.capabilities[0].platformName !== 'iOS') {
        throw new Error('Invalid iOS WDIO configuration');
    }

    console.log('Validating Locator Registry and Page Objects...');
    require(path.join(ROOT, 'config/locators.js'));
    require(path.join(ROOT, 'pages/LoginPage.js'));
    require(path.join(ROOT, 'pages/RegisterPage.js'));
    require(path.join(ROOT, 'pages/DashboardPage.js'));
    require(path.join(ROOT, 'pages/ProfilePage.js'));

    console.log('All syntax and configuration checks passed.');
}

main();
