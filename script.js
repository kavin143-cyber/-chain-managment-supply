
const API = "/api";

async function apiRequest(path, options = {}) {
    const response = await fetch(API + path, {
        headers: { "Content-Type": "application/json" },
        ...options
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Request failed");
    }

    return data;
}

async function loadInventory() {
    try {
        const items = await apiRequest("/inventory");

        document.getElementById("totalItems").textContent = items.length;

        document.getElementById("lowStock").textContent =
            items.filter(i => i.quantity <= i.minimum).length;

        document.getElementById("foodCount").textContent =
            items.filter(i => i.category === "Food")
                 .reduce((sum, i) => sum + i.quantity, 0);

        document.getElementById("medicineCount").textContent =
            items.filter(i => i.category === "Medicine")
                 .reduce((sum, i) => sum + i.quantity, 0);

        const table = document.getElementById("inventoryTable");
        table.innerHTML = "";

        items.forEach(item => {
            const status = item.quantity === 0 ? "Out of Stock" :
                item.quantity <= item.minimum ? "Low Stock" : "Available";

            const statusClass = item.quantity === 0 ? "danger" :
                item.quantity <= item.minimum ? "low" : "good";

            const row = document.createElement("tr");

            [
                item.name,
                item.category,
                item.quantity,
                item.minimum,
                status
            ].forEach((value, index) => {
                const cell = document.createElement("td");

                if (index === 4) {
                    const badge = document.createElement("span");
                    badge.className = `status-badge ${statusClass}`;
                    badge.textContent = value;
                    cell.appendChild(badge);
                } else {
                    cell.textContent = value;
                }

                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");
            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-btn";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => deleteItem(item.id));
            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);

            table.appendChild(row);
        });

    } catch (error) {
        alert(error.message);
    }
}

document.getElementById("inventoryForm").addEventListener("submit",
    async function(event) {
        event.preventDefault();

        const item = {
            name: document.getElementById("itemName").value.trim(),
            category: document.getElementById("category").value,
            quantity: Number(document.getElementById("quantity").value),
            minimum: Number(document.getElementById("minimum").value)
        };

        try {
            await apiRequest("/inventory", {
                method: "POST",
                body: JSON.stringify(item)
            });

            this.reset();
            await loadInventory();
            await loadAlerts();

        } catch (error) {
            alert(error.message);
        }
    }
);

async function deleteItem(id) {
    if (!confirm("Delete this inventory item?")) return;

    try {
        await apiRequest(`/inventory/${id}`, { method: "DELETE" });
        await loadInventory();
        await loadAlerts();
    } catch (error) {
        alert(error.message);
    }
}

async function loadPredictions() {
    const output = document.getElementById("predictionResults");
    output.textContent = "Analysing inventory...";

    try {
        const predictions = await apiRequest("/predictions");

        output.innerHTML = "";

        predictions.forEach(item => {
            const line = document.createElement("p");
            line.textContent =
                `${item.name}: ${item.prediction} — ${item.recommendation}`;
            output.appendChild(line);
        });

        if (!predictions.length) {
            output.textContent = "No inventory records available.";
        }

    } catch (error) {
        output.textContent = error.message;
    }
}

async function searchWeather() {
    const location = document.getElementById("locationInput").value.trim();

    if (!location) {
        alert("Please enter a location.");
        return;
    }

    showWeather(`/weather?location=${encodeURIComponent(location)}`);
}

async function getMyLocation() {
    if (!navigator.geolocation) {
        alert("Geolocation is not supported by this browser.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        position => {
            const { latitude, longitude } = position.coords;
            showWeather(`/weather?lat=${latitude}&lon=${longitude}`);
        },
        () => alert("Location permission denied or unavailable.")
    );
}

async function showWeather(path) {
    const output = document.getElementById("weatherResult");
    output.textContent = "Fetching weather data...";

    try {
        const weather = await apiRequest(path);

        output.replaceChildren();

        const title = document.createElement("h3");
        title.textContent = `Weather – ${weather.location}`;

        const details = document.createElement("p");
        details.textContent =
            `Temperature: ${weather.temperature} °C | ` +
            `Wind: ${weather.windSpeed} km/h | ` +
            `Rain: ${weather.rain} mm | ` +
            `Conditions: ${weather.condition}`;

        const time = document.createElement("small");
        time.textContent = `Updated: ${weather.time}`;

        output.append(title, details, time);

    } catch (error) {
        output.textContent = error.message;
    }
}

async function loadAlerts() {
    const output = document.getElementById("alertList");
    output.textContent = "Loading alerts...";

    try {
        const alerts = await apiRequest("/alerts");
        output.replaceChildren();

        if (!alerts.length) {
            output.textContent = "No active alerts. All systems normal.";
            return;
        }

        alerts.forEach(alert => {
            const line = document.createElement("p");
            line.textContent = `⚠ ${alert.message}`;
            output.appendChild(line);
        });

    } catch (error) {
        output.textContent = error.message;
    }
}

async function initialize() {
    await loadInventory();
    await loadAlerts();
}

initialize();
