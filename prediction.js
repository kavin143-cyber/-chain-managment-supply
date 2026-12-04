
const { getInventory } = require("./inventory");

function generatePredictions() {
    const items = getInventory();

    return items.map(item => {
        const dailyDemand = Math.max(
            1,
            Math.ceil(item.minimum / 10)
        );

        const daysRemaining = Math.floor(
            item.quantity / dailyDemand
        );

        let prediction;
        let recommendation;

        if (item.quantity === 0) {
            prediction = "Out of Stock";
            recommendation = "Restock required.";
        } else if (item.quantity <= item.minimum) {
            prediction = "Low Stock";
            recommendation = "Arrange replenishment.";
        } else if (daysRemaining <= 7) {
            prediction = "Supply May Run Low Soon";
            recommendation = "Review upcoming supply needs.";
        } else {
            prediction = "Stock Stable";
            recommendation = "Continue monitoring.";
        }

        return {
            name: item.name,
            category: item.category,
            currentStock: item.quantity,
            estimatedDailyDemand: dailyDemand,
            estimatedDaysRemaining: daysRemaining,
            prediction,
            recommendation
        };
    });
}

module.exports = { generatePredictions };
