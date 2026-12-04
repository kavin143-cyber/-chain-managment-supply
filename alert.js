
const { getInventory } = require("./inventory");

function generateAlerts() {
    const items = getInventory();
    const alerts = [];

    items.forEach(item => {
        if (item.quantity === 0) {
            alerts.push({
                type: "critical",
                message: `${item.name} is out of stock.`
            });
        } else if (item.quantity <= item.minimum) {
            alerts.push({
                type: "warning",
                message: `${item.name} has low stock. Available: ${item.quantity}.`
            });
        }
    });

    if (alerts.length === 0) {
        alerts.push({
            type: "success",
            message: "All inventory levels are currently above minimum stock."
        });
    }

    return alerts;
}

module.exports = { generateAlerts };
