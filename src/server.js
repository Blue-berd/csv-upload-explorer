const express = require("express");
const path = require("node:path");
const csvRoutes = require("./routes/csvRoutes");

const app = express();
const port = Number(process.env.PORT) || 3000;
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: false }));
app.use("/assets", express.static(path.join(__dirname, "../public")));
app.use("/", csvRoutes);
app.use((error, _req, res, _next) => {
  if (
    error instanceof Error &&
    (error.name === "MulterError" || error.message.includes("CSV files"))
  )
    return res
      .status(400)
      .redirect("/?error=" + encodeURIComponent(error.message));
  console.error(error);
  return res.status(500).send("Something went wrong while processing the CSV.");
});
if (require.main === module)
  app.listen(port, () =>
    console.log(`CSV viewer listening at http://localhost:${port}`),
  );
module.exports = app;
