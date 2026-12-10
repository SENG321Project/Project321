const express = require("express");
const eventRoutes = require("./routes/events");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("CampusEvent API is running!");
});

app.use("/api/v1/events", eventRoutes);

module.exports = app;