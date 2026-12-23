const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const ROOT = process.cwd();
const ALLURE_REPORT_DIR = path.join(ROOT, 'reports', 'allure-report');
const TEST_CASES_DIR = path.join(ALLURE_REPORT_DIR, 'data', 'test-cases');
const ATTACHMENTS_DIR = path.join(ALLURE_REPORT_DIR, 'data', 'attachments');
const SCREENSHOTS_DIR = path.join(ROOT, 'screenshots');
const VIDEOS_DIR = path.join(ROOT, 'reports', 'videos');
const OUTPUT_XLSX = path.join(ROOT, 'reports', 'Roacs_Mobile_Automation_Report.xlsx');

function readJsonSafe(filePath, fallback = null) {
    try {
        if (fs.existsSync(filePath)) {
            return JSON.parse(fs.readFileSync(filePath, 'utf8'));
        }
    } catch {
        // Ignore malformed JSON
    }
    return fallback;
}

function formatDuration(ms) {
    if (!ms || ms < 0) return '0s';
    const secs = (ms / 1000).toFixed(2);
    return `${secs}s`;
}

function getStatusStyle(status) {
    switch ((status || '').toLowerCase()) {
        case 'passed':
            return { fill: 'FFD4EDDA', font: 'FF155724' };
        case 'failed':
            return { fill: 'FFF8D7DA', font: 'FF721C24' };
        case 'broken':
            return { fill: 'FFFFF3CD', font: 'FF856404' };
        case 'skipped':
            return { fill: 'FFE2E3E5', font: 'FF383D41' };
        default:
            return { fill: 'FFE8DAEF', font: 'FF4A235A' };
    }
}

function collectAttachments(node, results = []) {
    if (!node) return results;
    if (Array.isArray(node.attachments)) {
        results.push(...node.attachments);
    }
    if (Array.isArray(node.steps)) {
        for (const step of node.steps) {
            collectAttachments(step, results);
        }
    }
    return results;
}

function formatSteps(steps = []) {
    return steps
        .map((s, idx) => `${idx + 1}. [${(s.status || '').toUpperCase()}] ${s.name} (${formatDuration(s.time?.duration)})`)
        .join('\n');
}

async function generateExcelReport() {
    if (!fs.existsSync(TEST_CASES_DIR)) {
        console.error('No generated Allure report found. Run "npm run allure:generate" first.');
        process.exit(1);
    }

    const summary = readJsonSafe(path.join(ALLURE_REPORT_DIR, 'widgets', 'summary.json'), {});
    const envList = readJsonSafe(path.join(ALLURE_REPORT_DIR, 'widgets', 'environment.json'), []);
    const testCaseFiles = fs.readdirSync(TEST_CASES_DIR).filter((f) => f.endsWith('.json'));
    const testCases = testCaseFiles
        .map((f) => readJsonSafe(path.join(TEST_CASES_DIR, f)))
        .filter(Boolean)
        .sort((a, b) => (a.time?.start || 0) - (b.time?.start || 0));

    const videoFiles = fs.existsSync(VIDEOS_DIR)
        ? fs.readdirSync(VIDEOS_DIR).filter((f) => f.endsWith('.mp4'))
        : [];

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Roacs Mobile Automation Framework';
    workbook.created = new Date();

    // =========================================================================
    // Sheet 1: Summary & Environment
    // =========================================================================
    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
        { header: 'Metric / Property', key: 'label', width: 32 },
        { header: 'Value', key: 'value', width: 50 },
    ];
    summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    summarySheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };

    const stats = summary.statistic || {};
    const total = stats.total || testCases.length;
    const passed = stats.passed || 0;
    const passRate = total > 0 ? `${((passed / total) * 100).toFixed(1)}%` : '0%';

    const summaryRows = [
        { label: 'Report Name', value: summary.reportName || 'Roacs Flutter Mobile Automation Report' },
        { label: 'Generated At', value: new Date().toLocaleString() },
        { label: 'Total Test Cases', value: total },
        { label: 'Passed', value: passed },
        { label: 'Failed', value: stats.failed || 0 },
        { label: 'Broken', value: stats.broken || 0 },
        { label: 'Skipped', value: stats.skipped || 0 },
        { label: 'Pass Rate', value: passRate },
        { label: 'Total Execution Duration', value: formatDuration(summary.time?.duration) },
        { label: '', value: '' },
        { label: '--- Environment Details ---', value: '' },
        ...envList.map((e) => ({ label: e.name, value: (e.values || []).join(', ') })),
    ];

    for (const row of summaryRows) {
        summarySheet.addRow(row);
    }

    // =========================================================================
    // Sheet 2: Test Results (with Embedded Screenshots & Video Links)
    // =========================================================================
    const resultsSheet = workbook.addWorksheet('Test Results');
    resultsSheet.columns = [
        { header: '#', key: 'index', width: 5 },
        { header: 'Feature / Section', key: 'feature', width: 24 },
        { header: 'Test Case Name', key: 'name', width: 45 },
        { header: 'Status', key: 'status', width: 12 },
        { header: 'Duration', key: 'duration', width: 12 },
        { header: 'Execution Steps', key: 'steps', width: 55 },
        { header: 'Error Message', key: 'error', width: 42 },
        { header: 'Screen Recording', key: 'video', width: 32 },
        { header: 'Screenshot Preview', key: 'screenshot', width: 26 },
    ];

    const headerRow = resultsSheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };
    headerRow.height = 24;

    testCases.forEach((tc, idx) => {
        const rowNum = idx + 2;
        const featureLabel = (tc.labels || []).find((l) => l.name === 'feature')?.value || tc.parentUid || 'General';
        const stepsText = formatSteps(tc.testStage?.steps || []);
        const errorText = tc.statusMessage || '';

        const allAttachments = [
            ...collectAttachments(tc.testStage),
            ...(tc.beforeStages || []).flatMap((s) => collectAttachments(s)),
            ...(tc.afterStages || []).flatMap((s) => collectAttachments(s)),
        ];

        const pngAttachment = allAttachments.find((a) => (a.type || '').includes('image/png') || (a.source || '').endsWith('.png'));
        const videoAttachment = allAttachments.find((a) => (a.type || '').includes('video/mp4') || (a.source || '').endsWith('.mp4'));

        // Match saved mp4 in reports/videos/ by sanitized name prefix if available
        const sanitizedTitle = (tc.name || '')
            .toLowerCase()
            .replace(/[^a-z0-9-_]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 50);
        const matchedVideoFile = videoFiles.find((vf) => vf.startsWith(sanitizedTitle));

        let videoCellValue = 'N/A (Passed)';
        if (matchedVideoFile) {
            videoCellValue = {
                text: `Open Video (${matchedVideoFile})`,
                hyperlink: `videos/${matchedVideoFile}`,
            };
        } else if (videoAttachment) {
            videoCellValue = {
                text: `Allure Video (${videoAttachment.source})`,
                hyperlink: `allure-report/data/attachments/${videoAttachment.source}`,
            };
        }

        const row = resultsSheet.addRow({
            index: idx + 1,
            feature: featureLabel,
            name: tc.name,
            status: (tc.status || 'unknown').toUpperCase(),
            duration: formatDuration(tc.time?.duration),
            steps: stepsText || 'No steps recorded',
            error: errorText,
            video: videoCellValue,
            screenshot: pngAttachment ? '' : 'No screenshot',
        });

        row.alignment = { vertical: 'top', wrapText: true };
        const style = getStatusStyle(tc.status);
        const statusCell = row.getCell('status');
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: style.fill } };
        statusCell.font = { bold: true, color: { argb: style.font } };
        statusCell.alignment = { horizontal: 'center', vertical: 'top' };

        if (typeof videoCellValue === 'object') {
            row.getCell('video').font = { color: { argb: 'FF0563C1' }, underline: true };
        }

        if (pngAttachment) {
            const imgPath = path.join(ATTACHMENTS_DIR, pngAttachment.source);
            if (fs.existsSync(imgPath)) {
                row.height = 175;
                const imageId = workbook.addImage({
                    filename: imgPath,
                    extension: 'png',
                });
                resultsSheet.addImage(imageId, {
                    tl: { col: 8, row: rowNum - 1 },
                    ext: { width: 105, height: 225 },
                    editAs: 'oneCell',
                });
            }
        } else {
            row.height = Math.max(45, Math.min(180, (stepsText.split('\n').length + 1) * 16));
        }
    });

    // =========================================================================
    // Sheet 3: Screenshots Gallery (All Captured PNGs)
    // =========================================================================
    const shotsSheet = workbook.addWorksheet('Screenshots Gallery');
    shotsSheet.columns = [
        { header: '#', key: 'index', width: 5 },
        { header: 'Screenshot File', key: 'file', width: 55 },
        { header: 'Captured At', key: 'mtime', width: 24 },
        { header: 'Embedded Screenshot', key: 'image', width: 32 },
    ];
    shotsSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    shotsSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };

    const pngFiles = fs.existsSync(SCREENSHOTS_DIR)
        ? fs.readdirSync(SCREENSHOTS_DIR).filter((f) => f.endsWith('.png'))
        : [];

    pngFiles.forEach((file, idx) => {
        const fullPath = path.join(SCREENSHOTS_DIR, file);
        const stat = fs.statSync(fullPath);
        const rowNum = idx + 2;

        const row = shotsSheet.addRow({
            index: idx + 1,
            file,
            mtime: stat.mtime.toLocaleString(),
            image: '',
        });
        row.height = 240;
        row.alignment = { vertical: 'top', wrapText: true };

        const imageId = workbook.addImage({
            filename: fullPath,
            extension: 'png',
        });
        shotsSheet.addImage(imageId, {
            tl: { col: 3, row: rowNum - 1 },
            ext: { width: 145, height: 310 },
            editAs: 'oneCell',
        });
    });

    // =========================================================================
    // Sheet 4: Screen Recordings (MP4 Links)
    // =========================================================================
    const videosSheet = workbook.addWorksheet('Screen Recordings');
    videosSheet.columns = [
        { header: '#', key: 'index', width: 5 },
        { header: 'Video File (.mp4)', key: 'file', width: 65 },
        { header: 'Size (KB)', key: 'size', width: 14 },
        { header: 'Recorded At', key: 'mtime', width: 24 },
        { header: 'Open Recording', key: 'link', width: 24 },
    ];
    videosSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    videosSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };

    videoFiles.forEach((file, idx) => {
        const fullPath = path.join(VIDEOS_DIR, file);
        const stat = fs.statSync(fullPath);
        const row = videosSheet.addRow({
            index: idx + 1,
            file,
            size: Math.round(stat.size / 1024),
            mtime: stat.mtime.toLocaleString(),
            link: { text: 'Play MP4 Video', hyperlink: `videos/${file}` },
        });
        row.getCell('link').font = { color: { argb: 'FF0563C1' }, underline: true };
    });

    await workbook.xlsx.writeFile(OUTPUT_XLSX);
    console.log(`Excel report generated at: ${OUTPUT_XLSX}`);
}

generateExcelReport().catch((err) => {
    console.error('Failed to generate Excel report:', err);
    process.exit(1);
});
