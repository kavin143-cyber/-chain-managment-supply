
const express = require("express");
const cors = require("cors");
const path = require("path");

const {
    getInventory,
    addItem,
    deleteItem
} = require("./inventory");

const { generatePredictions } = require("./prediction");
const { getWeather } = require("./weather");
const { generateAlerts } = require("./alerts");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "../frontend")));

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// Inventory API
app.get("/api/inventory", (req, res) => {
    res.json(getInventory());
});

app.post("/api/inventory", (req, res) => {
    const { name, category, quantity, minimum } = req.body;

    const allowedCategories = ["Food", "Medicine", "Water", "Other"];

    if (
        typeof name !== "string" ||
        !name.trim() ||
        !allowedCategories.includes(category) ||
        !Number.isInteger(quantity) ||
        !Number.isInteger(minimum) ||
        quantity < 0 ||
        minimum < 0
    ) {
        return res.status(400).json({
            error: "Enter valid inventory information."
        });
    }

    const item = addItem({ name, category, quantity, minimum });
    res.status(201).json(item);
});

app.delete("/api/inventory/:id", (req, res) => {
    const deleted = deleteItem(req.params.id);

    if (!deleted) {
        return res.status(404).json({
            error: "Inventory item not found."
        });
    }

    res.json({ message: "Item deleted successfully." });
});

// Prediction API
app.get("/api/predictions", (req, res) => {
    res.json(generatePredictions());
});

// Weather API
app.get("/api/weather", async (req, res) => {
    try {
        const { location, lat, lon } = req.query;

        if (
            (location && (lat !== undefined || lon !== undefined)) ||
            (lat !== undefined && lon === undefined) ||
            (lon !== undefined && lat === undefined) ||
            (!location && lat === undefined)
        ) {
            return res.status(400).json({
                error: "Provide a location or both latitude and longitude."
            });
        }

        const coordinatesProvided = lat !== undefined && lon !== undefined;

        if (
            coordinatesProvided &&
            (!Number.isFinite(Number(lat)) ||
             !Number.isFinite(Number(lon)) ||
             Number(lat) < -90 || Number(lat) > 90 ||
             Number(lon) < -180 || Number(lon) > 180)
        ) {
            return res.status(400).json({
                error: "Invalid coordinates."
            });
        }

        const weather = await getWeather(
            location,
            coordinatesProvided ? Number(lat) : undefined,
            coordinatesProvided ? Number(lon) : undefined
        );

        res.json(weather);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Alerts API
app.get("/api/alerts", (req, res) => {
    res.json(generateAlerts());
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        status: "online",
        project: "Bharat Supply AI"
    });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Bharat Supply AI running on port ${PORT}`);
});
