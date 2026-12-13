# Sheetwise — CSV Upload and Explorer

An Express/EJS app for uploading CSV files, exploring dynamic columns, searching
rows in the browser, sorting columns, paginating up to 100 rows per page, and
previewing numeric columns as a chart.

## Setup

Requires Node.js 24.

```sh
npm install
npm start
```

Visit `http://localhost:3000`. Run `npm run dev` for automatic restart during
development. Locally, uploaded files are stored in `uploads/`; each file is
limited to 5 MB.

## Vercel preview

The `development` branch is intended for Vercel Preview deployments. CSV files
are processed in memory and are not saved on Vercel. Uploads must be repeated
after refreshing the page or opening a new session.

## Structure

```text
src/
  controllers/    Request-to-view logic
  models/         CSV parsing and upload directory access
  routes/         Multer upload and page routes
  views/          EJS page with dynamic table headings
public/css/       Responsive styles
public/js/        Browser search, sorting, pagination, chart
uploads/          Local uploaded CSVs (ignored by Git)
```

Upload only comma-delimited `.csv` files. Search and sort run in client-side
JavaScript; the table paginates at 100 records per page. The lightweight canvas
chart shows up to ten values when the selected column contains numbers.
