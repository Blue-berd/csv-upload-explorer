const path = require("node:path");
const csvModel = require("../models/csvModel");

function home(req, res) {
  const files = csvModel.listFiles();
  const selectedName = req.query.file || files[0]?.name;
  const selectedData = selectedName ? csvModel.readCsv(selectedName) : null;
  return res.render("index", {
    files,
    selectedName: selectedData ? selectedName : null,
    selectedData,
    error: req.query.error || null,
  });
}

function upload(req, res) {
  if (!req.file)
    return res.redirect("/?error=Choose%20a%20CSV%20file%20to%20upload");
  if (process.env.VERCEL) {
    const name = path.basename(req.file.originalname);
    const uploadedAt = new Date().toISOString();
    const files = [{ name, size: req.file.size, uploadedAt }];
    return res.render("index", {
      files,
      selectedName: name,
      selectedData: csvModel.parseCsv(req.file.buffer),
      error: null,
    });
  }
  return res.redirect(`/?file=${encodeURIComponent(req.file.filename)}`);
}

module.exports = { home, upload };
