(() => {
  const dataElement = document.querySelector("#csvData");
  const input = document.querySelector("#tableSearch");
  const table = document.querySelector("#dataTable");
  if (!dataElement || !table || !input) return;
  const data = JSON.parse(dataElement.textContent);
  const tbody = table.tBodies[0];
  const pageSize = 100;
  let filtered = [...data.rows];
  let page = 0;
  let sort = { key: null, direction: 1 };
  const info = document.querySelector("#pageInfo");
  const prev = document.querySelector("#prevPage");
  const next = document.querySelector("#nextPage");
  const escape = (text) =>
    String(text).replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );
  function render() {
    const start = page * pageSize;
    tbody.innerHTML = filtered
      .slice(start, start + pageSize)
      .map(
        (row) =>
          `<tr>${data.headers.map((header) => `<td>${escape(row[header] ?? "")}</td>`).join("")}</tr>`,
      )
      .join("");
    info.textContent = filtered.length
      ? `Showing ${start + 1}–${Math.min(start + pageSize, filtered.length)} of ${filtered.length} rows`
      : "No matching rows";
    prev.disabled = page === 0;
    next.disabled = start + pageSize >= filtered.length;
    drawChart();
  }
  function drawChart() {
    const canvas = document.querySelector("#dataChart");
    const key = document.querySelector("#chartColumn").value;
    const values = filtered.slice(0, 10).map((row) => Number(row[key]));
    const context = canvas.getContext("2d");
    const width = canvas.clientWidth;
    const height = canvas.height;
    canvas.width = width * devicePixelRatio;
    context.scale(devicePixelRatio, devicePixelRatio);
    context.clearRect(0, 0, width, height);
    if (!values.length || values.some((value) => !Number.isFinite(value))) {
      context.fillStyle = "#a8a7b2";
      context.font = "12px sans-serif";
      context.fillText(
        "Choose a numeric column to preview its first 10 values",
        8,
        25,
      );
      return;
    }
    const max = Math.max(...values, 1);
    const gap = 7;
    const barWidth = Math.max(8, (width - gap * values.length) / values.length);
    values.forEach((value, index) => {
      const barHeight = Math.max(2, (value / max) * (height - 28));
      const x = index * (barWidth + gap);
      context.fillStyle = "#7c6bdd";
      context.beginPath();
      context.roundRect(x, height - barHeight - 19, barWidth, barHeight, 4);
      context.fill();
      context.fillStyle = "#9c9ba6";
      context.font = "9px sans-serif";
      context.fillText(String(index + 1), x + barWidth / 2 - 2, height - 5);
    });
  }
  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();
    filtered = data.rows.filter((row) =>
      data.headers.some((header) =>
        String(row[header] ?? "")
          .toLowerCase()
          .includes(query),
      ),
    );
    page = 0;
    render();
  });
  table.querySelectorAll(".sort-button").forEach((button) =>
    button.addEventListener("click", () => {
      const key = button.dataset.column;
      sort = { key, direction: sort.key === key ? -sort.direction : 1 };
      filtered.sort((a, b) => {
        const av = a[key] ?? "";
        const bv = b[key] ?? "";
        const an = Number(av);
        const bn = Number(bv);
        return Number.isFinite(an) &&
          Number.isFinite(bn) &&
          av !== "" &&
          bv !== ""
          ? (an - bn) * sort.direction
          : String(av).localeCompare(String(bv), undefined, { numeric: true }) *
              sort.direction;
      });
      page = 0;
      render();
    }),
  );
  prev.addEventListener("click", () => {
    page--;
    render();
  });
  next.addEventListener("click", () => {
    page++;
    render();
  });
  document.querySelector("#chartColumn").addEventListener("change", drawChart);
  window.addEventListener("resize", drawChart);
  render();
})();
