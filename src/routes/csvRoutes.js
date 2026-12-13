const express = require("express");
const multer = require("multer");
const path = require("node:path");
const { uploadDir } = require("../models/csvModel");
const controller = require("../controllers/csvController");

const diskStorage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDir),
  filename: (_req, file, callback) => {
    const safe = path
      .basename(file.originalname)
      .replace(/[^a-zA-Z0-9._-]/g, "_");
    callback(null, `${Date.now()}-${safe}`);
  },
});
const storage = process.env.VERCEL ? multer.memoryStorage() : diskStorage;
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const validExt = path.extname(file.originalname).toLowerCase() === ".csv";
    const validMime = [
      "text/csv",
      "application/vnd.ms-excel",
      "application/csv",
      "text/plain",
      "application/octet-stream",
    ].includes(file.mimetype);
    callback(
      validExt && validMime ? null : new Error("Only CSV files are accepted."),
      validExt && validMime,
    );
  },
});

const router = express.Router();
router.get("/", controller.home);
router.post("/upload", upload.single("csvFile"), controller.upload);
module.exports = router;
