const path = require("path");
const XLSX = require("xlsx");
const incubatees = require("./incubatees");

const outputPath = path.join(__dirname, "incubatees.xlsx");

const rows = incubatees.map(({ id, founderName, companyName, email, phone }) => ({
  "ID": id,
  "Founder Name": founderName || "",
  "Company Name": companyName || "",
  "Email": email || "",
  "Phone": phone == null ? "" : String(phone),
}));

const worksheet = XLSX.utils.json_to_sheet(rows, {
  header: ["ID", "Founder Name", "Company Name", "Email", "Phone"],
});

worksheet["!cols"] = [
  { wch: 8 },
  { wch: 32 },
  { wch: 42 },
  { wch: 36 },
  { wch: 16 },
];
worksheet["!autofilter"] = { ref: `A1:E${rows.length + 1}` };

const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, "Incubatees");
XLSX.writeFile(workbook, outputPath);

console.log(`Exported ${rows.length} incubatees to ${outputPath}`);
