// Catalogue files are measured at build time so the size shown on the buttons
// stays correct whenever a PDF is replaced.
const { statSync } = require("node:fs");
const path = require("node:path");

const catalogueDirectory = path.resolve(__dirname, "../../assets/download");

function describeSize(bytes) {
  const megabytes = bytes / (1024 * 1024);
  if (megabytes >= 10) return `${Math.round(megabytes)} MB`;
  if (megabytes >= 1) return `${megabytes.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

module.exports = [
  { key: "fuji", brand: "Japan Fuji", label: "Japan Fuji catalogue", file: "fuji-catalogue.pdf" },
  { key: "mitsubishi", brand: "Shanghai Mitsubishi", label: "Mitsubishi catalogue", file: "mitsubishi-catalogue.pdf" },
].map((catalogue) => {
  const url = `/assets/download/${catalogue.file}`;
  const bytes = statSync(path.join(catalogueDirectory, catalogue.file)).size;
  return { ...catalogue, url, bytes, size: describeSize(bytes), type: "PDF" };
});
