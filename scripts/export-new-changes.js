const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ExcelJS = require('exceljs');

const ROOT = process.cwd();
const THUMBS = path.join(ROOT, 'reports', '.tmp_new_changes');
const OUT = path.join(ROOT, 'reports', 'New_Changes_Screenshots_Google_Sheets.xlsx');

const ROWS = [
    {
        page: 'Dashboard page',
        issue: "[Medium] New Quick Actions 4-card row truncates labels ('Schedul...', 'In-Revie...', 'Comple...') and wraps '>' in 'View details >' onto a second line.",
        file: 'step_failed_verify_ai_risk_assessment_and_executive_summary_sections_2026-12-29T05-06-43-374Z.png',
    },
    {
        page: 'AI Insights tab',
        issue: '[Medium] Moving Quick Actions above tabs pushes AI Insights below the fold and scrolls the tab bar & menu off-screen.',
        file: 'step_failed_open_reports_tab_2026-12-29T05-07-54-972Z.png',
    },
    {
        page: 'Registration page',
        issue: '[High] Top Inspecto / Powered by NeoEHS logo still overlaps and clips behind the Android status bar when scrolling.',
        file: 'signup_valid_format_data_2026-12-29T04-52-42-495Z.png',
    },
    {
        page: 'Employee Directory page',
        issue: "[Low] Rightmost filter chip next to 'Branch/Plant' still clips at the right edge ('1 branch/plant available' & Add Employee overlap fixed).",
        file: 'e2e_11_employee_add_invalid_2026-12-29T05-40-33-826Z.png',
    },
    {
        page: 'Side Menu (Drawer)',
        issue: "[Verified Fix] Renamed 'Equipments' -> 'Equipment', fixed 'ABC.pvt.ltd' casing, full email visible, and avatar badge fixed.",
        file: 'failed_5_equipments_-_add_form_format_test_regression_2026-12-29T05-41-02-480Z.png',
    },
    {
        page: 'Profile & Logout',
        issue: '[Verified] Profile screen & Logout -> Login flow passed E2E testing on updated build.',
        file: 'e2e_13_profile_screen_2026-12-29T05-41-33-372Z.png',
    },
];

async function main() {
    fs.mkdirSync(THUMBS, { recursive: true });
    const manifest = ROWS.map((r, i) => ({
        src: path.join(ROOT, 'screenshots', r.file),
        dst: path.join(THUMBS, `nc_${i}.jpg`),
    }));
    const manifestPath = path.join(THUMBS, 'm.json');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest), 'utf8');

    const ps = `
Add-Type -AssemblyName System.Drawing
$items = Get-Content -Raw -Path '${manifestPath.replace(/'/g, "''")}' | ConvertFrom-Json
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 75L)
foreach ($it in $items) {
    $img = [System.Drawing.Image]::FromFile($it.src)
    $w = 360
    $h = [int]([double]$img.Height * $w / $img.Width)
    $bmp = New-Object System.Drawing.Bitmap($w, $h)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.DrawImage($img, 0, 0, $w, $h)
    $bmp.Save($it.dst, $codec, $ep)
    $g.Dispose()
    $bmp.Dispose()
    $img.Dispose()
}
`;
    const psPath = path.join(THUMBS, 'r.ps1');
    fs.writeFileSync(psPath, ps, 'utf8');
    execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psPath], {
        stdio: 'inherit',
    });

    const wb = new ExcelJS.Workbook();
    const sh = wb.addWorksheet('new changes');
    sh.columns = [
        { header: 'PAGE', key: 'page', width: 26 },
        { header: 'ISSUES', key: 'issue', width: 58 },
        { header: 'SCREENSHOT', key: 'shot', width: 30 },
    ];
    sh.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sh.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF9900' } };

    ROWS.forEach((r, i) => {
        const row = sh.addRow({ page: r.page, issue: r.issue, shot: '' });
        row.alignment = { vertical: 'top', wrapText: true };
        row.height = 225;
        const id = wb.addImage({ filename: manifest[i].dst, extension: 'jpeg' });
        sh.addImage(id, {
            tl: { col: 2, row: i + 1 },
            ext: { width: 135, height: 290 },
            editAs: 'oneCell',
        });
    });

    await wb.xlsx.writeFile(OUT);
    fs.rmSync(THUMBS, { recursive: true, force: true });
    console.log(`Generated: ${OUT}`);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
