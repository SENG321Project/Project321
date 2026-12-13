

const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");

const dbPath = process.env.NODE_ENV === "test"
    ? ":memory:"
    : path.join(__dirname, "campusevent.db");

const db = new DatabaseSync(dbPath);

db.exec("PRAGMA foreign_keys = ON;");

const schemaPath = path.join(__dirname, "schema.sql");

const schema = fs.readFileSync(schemaPath, "utf8");

db.exec(schema);

console.log("Database initialized successfully!");

module.exports = db;
