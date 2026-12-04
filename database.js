
const fs = require("fs");
const path = require("path");

const dataFile = path.join(__dirname, "inventory-data.json");

const initialData = [
    {
        id: 1,
        name: "Rice",
        category: "Food",
        quantity: 500,
        minimum: 100
    },
    {
        id: 2,
        name: "Drinking Water",
        category: "Water",
        quantity: 250,
        minimum: 100
    },
    {
        id: 3,
        name: "First Aid Kits",
        category: "Medicine",
        quantity: 35,
        minimum: 50
    },
    {
        id: 4,
        name: "Dry Food Packets",
        category: "Food",
        quantity: 120,
        minimum: 40
    },
    {
        id: 5,
        name: "Basic Medical Supplies",
        category: "Medicine",
        quantity: 80,
        minimum: 30
    }
];

function initializeDatabase() {
    if (!fs.existsSync(dataFile)) {
        fs.writeFileSync(dataFile, JSON.stringify(initialData, null, 2));
    }
}

function getData() {
    initializeDatabase();
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

function saveData(data) {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

module.exports = {
    getData,
    saveData
};
