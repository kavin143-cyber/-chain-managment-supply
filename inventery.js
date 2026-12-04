
const { getData, saveData } = require("./database");

function getInventory() {
    return getData();
}

function addItem(item) {
    const items = getData();

    const newItem = {
        id: Date.now(),
        name: item.name.trim(),
        category: item.category,
        quantity: Number(item.quantity),
        minimum: Number(item.minimum)
    };

    items.push(newItem);
    saveData(items);

    return newItem;
}

function deleteItem(id) {
    const items = getData();
    const updatedItems = items.filter(item => item.id !== Number(id));

    if (items.length === updatedItems.length) {
        return false;
    }

    saveData(updatedItems);
    return true;
}

module.exports = {
    getInventory,
    addItem,
    deleteItem
};
