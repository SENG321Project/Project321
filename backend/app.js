const express = require("express");
const path = require("node:path");
const fs = require("node:fs");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const eventRoutes = require("./routes/events");
const ticketRoutes = require("./routes/tickets");

let swaggerUi = null;
let YAML = null;
try {
  swaggerUi = require("swagger-ui-express");
  YAML = require("yamljs");
} catch (_) {

}

const app = express();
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

const publicDir = path.join(__dirname, "public");
if (fs.existsSync(publicDir)) {
  app.use("/ui", express.static(publicDir));
}

if (swaggerUi && YAML) {
  const swaggerPath = path.join(__dirname, "..", "openapi.yaml");
  if (fs.existsSync(swaggerPath)) {
    const swaggerDocument = YAML.load(swaggerPath);
    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  }
}

module.exports = app;
