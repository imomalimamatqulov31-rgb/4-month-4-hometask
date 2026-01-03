const fs = require("fs/promises");
const path = require("path");

async function writeDB(filename, data) {
   await fs.writeFile(path.join(process.cwd(), "db", filename), JSON.stringify(data, null, 4));
    return true
}

module.exports = writeDB;