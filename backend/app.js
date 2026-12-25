const express = require("express");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const eventRoutes = require("./routes/events");
const ticketRoutes = require("./routes/tickets");
const path = require("path");
const path = require("path");
let swaggerUi = null;
let YAML = null;
try {
  swaggerUi = require("swagger-ui-express");
  YAML = require("yamljs");
} catch (_) {
  // CI test ortaminda paket yoksa patlamasin
}

app.use(express.json());

app.get("/", (req, res) => {
    res.send("CampusEvent API is running!");
});

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/tickets", ticketRoutes);
const swaggerDocument = YAML.load(path.join(__dirname, "..", "openapi.yaml"));
if (swaggerUi && YAML) {
  const swaggerDocument = YAML.load(path.join(__dirname, "..", "openapi.yaml"));
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
}
module.exports = app;