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
  return res.redirect(`/?file=${encodeURIComponent(req.file.filename)}`);
}

module.exports = { home, upload };
