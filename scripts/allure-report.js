const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = process.cwd();
const RESULTS_DIR = path.join(ROOT, 'reports', 'allure-results');
const REPORT_DIR = path.join(ROOT, 'reports', 'allure-report');
const SINGLE_FILE_DIR = path.join(ROOT, 'reports', 'allure-single-file');
const REPORT_HISTORY_DIR = path.join(REPORT_DIR, 'history');
const RESULTS_HISTORY_DIR = path.join(RESULTS_DIR, 'history');
const CATEGORIES_SRC = path.join(ROOT, 'config', 'categories.json');

/**
 * Ensures Java is available in PATH (falls back to JAVA_HOME if needed on Windows).
 */
function buildEnvWithJava() {
    const env = { ...process.env };
    if (env.JAVA_HOME) {
        const javaBin = path.join(env.JAVA_HOME, 'bin');
        if (fs.existsSync(javaBin)) {
            const pathKey = Object.keys(env).find((k) => k.toLowerCase() === 'path') || 'PATH';
            env[pathKey] = `${javaBin}${path.delimiter}${env[pathKey] || ''}`;
        }
    }
    return env;
}

function getAllureBin() {
    const binName = process.platform === 'win32' ? 'allure.cmd' : 'allure';
    const localBin = path.join(ROOT, 'node_modules', '.bin', binName);
    return fs.existsSync(localBin) ? `"${localBin}"` : 'npx allure';
}

/**
 * Recursively copies a directory if it exists.
 */
function copyDirSync(src, dest) {
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);
        if (entry.isDirectory()) {
            copyDirSync(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

function preserveHistory() {
    if (fs.existsSync(REPORT_HISTORY_DIR)) {
        fs.mkdirSync(RESULTS_DIR, { recursive: true });
        copyDirSync(REPORT_HISTORY_DIR, RESULTS_HISTORY_DIR);
        console.log('Preserved previous Allure history for trend reporting.');
    }
    if (fs.existsSync(CATEGORIES_SRC) && fs.existsSync(RESULTS_DIR)) {
        fs.copyFileSync(CATEGORIES_SRC, path.join(RESULTS_DIR, 'categories.json'));
    }
}

function generateReport() {
    if (!fs.existsSync(RESULTS_DIR)) {
        console.error(`No Allure results found at: ${RESULTS_DIR}`);
        process.exit(1);
    }
    preserveHistory();
    execSync(`${getAllureBin()} generate "${RESULTS_DIR}" --clean -o "${REPORT_DIR}"`, {
        stdio: 'inherit',
        env: buildEnvWithJava(),
    });
    console.log(`Allure HTML report generated at: ${REPORT_DIR}`);
}

function openReport() {
    if (!fs.existsSync(REPORT_DIR)) {
        generateReport();
    }
    execSync(`${getAllureBin()} open "${REPORT_DIR}"`, {
        stdio: 'inherit',
        env: buildEnvWithJava(),
    });
}

function serveReport() {
    preserveHistory();
    execSync(`${getAllureBin()} serve "${RESULTS_DIR}"`, {
        stdio: 'inherit',
        env: buildEnvWithJava(),
    });
}

function cleanReports() {
    for (const dir of [RESULTS_DIR, REPORT_DIR, path.join(ROOT, 'reports', 'videos')]) {
        if (fs.existsSync(dir)) {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    }
    fs.mkdirSync(RESULTS_DIR, { recursive: true });
    console.log('Cleaned Allure results, reports, and videos.');
}

function generateSingleFileReport() {
    if (!fs.existsSync(RESULTS_DIR)) {
        console.error(`No Allure results found at: ${RESULTS_DIR}`);
        process.exit(1);
    }
    preserveHistory();
    execSync(`${getAllureBin()} generate "${RESULTS_DIR}" --single-file --clean -o "${SINGLE_FILE_DIR}"`, {
        stdio: 'inherit',
        env: buildEnvWithJava(),
    });
    console.log(`Shareable single-file Allure report generated at: ${path.join(SINGLE_FILE_DIR, 'index.html')}`);
}

const command = process.argv[2] || 'generate';
switch (command) {
    case 'generate':
        generateReport();
        break;
    case 'share':
        generateSingleFileReport();
        break;
    case 'open':
        openReport();
        break;
    case 'serve':
        serveReport();
        break;
    case 'clean':
        cleanReports();
        break;
    default:
        console.error(`Unknown allure command: ${command}`);
        process.exit(1);
}
