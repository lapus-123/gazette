#!/usr/bin/env node
/**
 * generate-file-list.js
 *
 * Scans the local /files folder and prints ready-to-paste
 * entries for the FILES array in index.html — so you don't
 * have to check file sizes by hand.
 *
 * USAGE:
 *   1. Place this script in the root of your gazette repo
 *      (the same folder that contains /files and index.html).
 *   2. Run:  node generate-file-list.js
 *   3. Copy the printed output and paste it into the FILES
 *      array in index.html.
 *
 * NOTES:
 *   - "date" defaults to each file's last-modified date on disk.
 *     Edit it afterward if you want the actual publish date instead.
 *   - Hidden files (starting with ".", e.g. .DS_Store, .gitkeep)
 *     are skipped automatically.
 *   - Folders inside /files are skipped — only top-level files
 *     are listed.
 *   - No "name" field is included, since index.html auto-generates
 *     the display name from the filename. Add a "name:" line
 *     yourself in any entry where you want a custom title instead.
 */

const fs = require('fs');
const path = require('path');

const FILES_DIR = path.join(__dirname, 'files');

function toISODate(d) {
  return d.toISOString().slice(0, 10); // YYYY-MM-DD
}

function main() {
  if (!fs.existsSync(FILES_DIR)) {
    console.error(`Could not find a "files" folder at: ${FILES_DIR}`);
    console.error('Make sure this script sits next to your /files folder.');
    process.exit(1);
  }

  const entries = fs.readdirSync(FILES_DIR)
    .filter(name => !name.startsWith('.'))
    .filter(name => fs.statSync(path.join(FILES_DIR, name)).isFile())
    .sort((a, b) => a.localeCompare(b));

  if (entries.length === 0) {
    console.log('No files found in /files.');
    return;
  }

  const lines = entries.map(name => {
    const fullPath = path.join(FILES_DIR, name);
    const stat = fs.statSync(fullPath);
    const relPath = 'files/' + name;
    const size = stat.size;
    const date = toISODate(stat.mtime);

    return `    {
      path: "${relPath}",
      size: ${size},
      date: "${date}"
    },`;
  });

  console.log('\n// ─── Paste into the FILES array in index.html ───\n');
  console.log(lines.join('\n'));
  console.log('\n// ──────────────────────────────────────────────\n');
}

main();
