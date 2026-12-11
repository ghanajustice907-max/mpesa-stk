require("dotenv").config();

const express = require("express");
const path = require("path");
const fs = require("fs");

const payheroRoutes = require("./routes/payhero");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

const publicDir = path.join(__dirname, "public");
if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
}
app.use(express.static(__dirname));

app.get("/favicon.ico", (req, res) => {
    res.status(204).end();
});

app.get("/health", (req, res) => {
    res.json({
        status: "ok",
        env: process.env.DARAJA_ENV || "sandbox",
        timestamp: new Date().toISOString()
    });
});

app.use("/api/payhero", payheroRoutes);

app.get("/", (req, res) => {
    const publicIndex = path.join(publicDir, "index.html");
    const rootIndex = path.join(__dirname, "index.html");

    if (fs.existsSync(publicIndex)) {
        return res.sendFile(publicIndex);
    }
    if (fs.existsSync(rootIndex)) {
        return res.sendFile(rootIndex);
    }
    return res.status(404).send("index.html not found");
});

app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

app.use((err, req, res, next) => {
    console.error("Unhandled server error:", err);
    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Daraja environment: ${process.env.DARAJA_ENV || "sandbox"}`);
});
