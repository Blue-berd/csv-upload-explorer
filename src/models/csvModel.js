const path = require("node:path");
const fs = require("node:fs");
const { parse } = require("csv-parse/sync");
const uploadDir = path.join(__dirname, "../../uploads");
if (!process.env.VERCEL) fs.mkdirSync(uploadDir, { recursive: true });

function listFiles() {
  if (process.env.VERCEL || !fs.existsSync(uploadDir)) return [];
  return fs
    .readdirSync(uploadDir)
    .filter((name) => name.toLowerCase().endsWith(".csv"))
    .map((name) => {
      const stat = fs.statSync(path.join(uploadDir, name));
      return { name, size: stat.size, uploadedAt: stat.mtime.toISOString() };
    })
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
}

function readCsv(name) {
  if (
    typeof name !== "string" ||
    path.basename(name) !== name ||
    !name.toLowerCase().endsWith(".csv")
  )
    return null;
  const filePath = path.join(uploadDir, name);
  if (!fs.existsSync(filePath)) return null;
  return parseCsv(fs.readFileSync(filePath));
}

function parseCsv(contents) {
  const records = parse(contents, {
    bom: true,
    skip_empty_lines: true,
    relax_column_count: true,
    trim: true,
  });
  if (!records.length) return { headers: [], rows: [] };
  const headers = records[0].map(
    (header, index) => header || `Column ${index + 1}`,
  );
  const rows = records
    .slice(1)
    .map((record) =>
      Object.fromEntries(
        headers.map((header, index) => [header, record[index] ?? ""]),
      ),
    );
  return { headers, rows };
}

module.exports = { uploadDir, listFiles, readCsv, parseCsv };
