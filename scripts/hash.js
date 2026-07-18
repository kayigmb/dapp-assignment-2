const crypto = require("crypto");
const fs = require("fs");

const file = process.argv[2] || "alu-logo.png";
const hash = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
console.log(`SHA-256 of ${file}:`);
console.log("0x" + hash);
