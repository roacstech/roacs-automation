const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ExcelJS = require('exceljs');

const ROOT = process.cwd();
const SCREENSHOTS_DIR = path.join(ROOT, 'screenshots');
const THUMBS_DIR = path.join(ROOT, 'reports', '.tmp_thumbs');
const OUTPUT_XLSX = path.join(ROOT, 'reports', 'Failure_Screenshots_Google_Sheets.xlsx');

function inferPage(prefix) {
    if (prefix.includes('login')) return 'Login page';
    if (prefix.includes('signup') || prefix.includes('register')) return 'Registration page';
    if (prefix.includes('forgotpwd') || prefix.includes('forgot_password')) return 'Forgot Password page';
    if (prefix.includes('mpin_mismatch') || prefix.includes('change_mpin')) return 'Change MPIN page';
    if (prefix.includes('mpin')) return 'MPIN Lock Screen';
    if (prefix.includes('quickcreate')) return 'Inspection - Quick Create Checklist';
    if (prefix.includes('library')) return 'Inspection - Recommended Library';
    if (prefix.includes('schedule_inspection')) return 'Inspection - Schedule';
    if (prefix.includes('equipment')) return 'Equipments - Add Form';
    if (prefix.includes('employee')) return 'Employee Directory page';
    if (prefix.includes('branches_plants') || prefix.includes('crud_branch')) return 'Branches & Plants';
    if (prefix.includes('profile')) return 'Profile page';
    if (prefix.includes('reports') || prefix.includes('quick_actions')) return 'Reports tab';
    if (prefix.includes('ai_insights')) return 'AI Insights tab';
    if (prefix.includes('language')) return 'Language Selector';
    if (prefix.includes('notifications')) return 'Notifications page';
    if (prefix.includes('navigation_menu') || prefix.includes('mining')) return 'Side Menu (Drawer)';
    if (prefix.includes('dashboard')) return 'Dashboard page';
    return 'Application Screen';
}

function isFailureOrNegativeShot(name) {
    const lower = name.toLowerCase();
    return (
        lower.startsWith('failed_') ||
        lower.startsWith('step_failed_') ||
        lower.includes('invalid') ||
        lower.includes('mismatch') ||
        lower.includes('numbers_in_text') ||
        lower.includes('numbers_only') ||
        lower.includes('special_chars') ||
        lower.includes('script_injection') ||
        lower.includes('text_in_number') ||
        lower.includes('whitespace') ||
        lower.includes('no_editable_inputs') ||
        lower.includes('profile_edit_no_inputs') ||
        lower.includes('remaining_language_selector')
    );
}

function formatIssueLabel(prefix) {
    return prefix
        .replace(/^(failed_|step_failed_)/, '')
        .replace(/_/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function generateCompressedThumbnails(filePairs) {
    fs.mkdirSync(THUMBS_DIR, { recursive: true });
    const manifestPath = path.join(THUMBS_DIR, 'manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify(filePairs), 'utf8');

    const psScript = `
Add-Type -AssemblyName System.Drawing
$items = Get-Content -Raw -Path '${manifestPath.replace(/'/g, "''")}' | ConvertFrom-Json
$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 75L)
foreach ($item in $items) {
    $img = [System.Drawing.Image]::FromFile($item.src)
    $w = 360
    $h = [int]([double]$img.Height * $w / $img.Width)
    $bmp = New-Object System.Drawing.Bitmap($w, $h)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.DrawImage($img, 0, 0, $w, $h)
    $bmp.Save($item.dst, $jpegCodec, $encParams)
    $g.Dispose()
    $bmp.Dispose()
    $img.Dispose()
}
`;
    const psFile = path.join(THUMBS_DIR, 'resize.ps1');
    fs.writeFileSync(psFile, psScript, 'utf8');
    execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psFile], {
        stdio: 'inherit',
    });
}

async function main() {
    const files = fs
        .readdirSync(SCREENSHOTS_DIR)
        .filter((f) => f.endsWith('.png') && isFailureOrNegativeShot(f))
        .sort();

    const latestByPrefix = new Map();
    for (const file of files) {
        const prefix = file.replace(/_\d{4}-\d{2}-\d{2}T.*$/, '');
        latestByPrefix.set(prefix, file);
    }

    const entries = Array.from(latestByPrefix.entries()).map(([prefix, file], idx) => ({
        prefix,
        src: path.join(SCREENSHOTS_DIR, file),
        dst: path.join(THUMBS_DIR, `thumb_${idx}.jpg`),
    }));

    generateCompressedThumbnails(entries.map(({ src, dst }) => ({ src, dst })));

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Failure Screenshots');

    sheet.columns = [
        { header: 'PAGE', key: 'page', width: 32 },
        { header: 'FAILURE / ISSUE CASE', key: 'issue', width: 58 },
        { header: 'SCREENSHOT', key: 'screenshot', width: 30 },
    ];

    const header = sheet.getRow(1);
    header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF9900' } };
    header.height = 24;

    let rowIndex = 2;
    for (const entry of entries) {
        const row = sheet.addRow({
            page: inferPage(entry.prefix),
            issue: formatIssueLabel(entry.prefix),
            screenshot: '',
        });
        row.alignment = { vertical: 'top', wrapText: true };
        row.height = 225;

        const imageId = workbook.addImage({
            filename: entry.dst,
            extension: 'jpeg',
        });
        sheet.addImage(imageId, {
            tl: { col: 2, row: rowIndex - 1 },
            ext: { width: 135, height: 290 },
            editAs: 'oneCell',
        });
        rowIndex++;
    }

    await workbook.xlsx.writeFile(OUTPUT_XLSX);
    fs.rmSync(THUMBS_DIR, { recursive: true, force: true });

    const sizeMB = (fs.statSync(OUTPUT_XLSX).size / (1024 * 1024)).toFixed(2);
    console.log(
        `Generated compressed Failure Screenshots workbook (${entries.length} screenshots, ${sizeMB} MB) at: ${OUTPUT_XLSX}`
    );
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
