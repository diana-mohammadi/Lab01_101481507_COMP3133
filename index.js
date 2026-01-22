const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

const inputFile = path.join(__dirname, "input_countries.csv");
const canadaFile = path.join(__dirname, "canada.txt");
const usaFile = path.join(__dirname, "usa.txt");

// a) Delete canada.txt and usa.txt if they already exist
function deleteIfExists(filePath) {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    console.log(`Deleted existing file: ${path.basename(filePath)}`);
  }
}

deleteIfExists(canadaFile);
deleteIfExists(usaFile);

// Create write streams
const canadaStream = fs.createWriteStream(canadaFile, { flags: "a" });
const usaStream = fs.createWriteStream(usaFile, { flags: "a" });

// Write headers (match sample output)
canadaStream.write("country,year,population\n");
usaStream.write("country,year,population\n");

// b,c) Read CSV using stream and filter Canada + United States
fs.createReadStream(inputFile)
  .pipe(csv())
  .on("data", (row) => {
    // Your CSV columns are expected to be: country, year, population
    // csv-parser reads them as strings.
    const country = (row.country || "").trim().toLowerCase();
    const year = (row.year || "").trim();
    const population = (row.population || "").trim();

    if (country === "canada") {
      canadaStream.write(`canada,${year},${population}\n`);
    }

    // Sometimes it might be "United States" or "United States of America"
    if (country === "united states" || country === "united states of america") {
      // write as "united states" or keep original; lab asks "United States"
      usaStream.write(`united states,${year},${population}\n`);
    }
  })
  .on("end", () => {
    canadaStream.end();
    usaStream.end();
    console.log("Done! Created canada.txt and usa.txt");
  })
  .on("error", (err) => {
    console.error("Error reading CSV:", err);
  });
