const express = require("express");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("CampusEvent API is running!");
});

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

module.exports = app;
