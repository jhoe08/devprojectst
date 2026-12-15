const { TableRepository, parseFilters } = require('./TableRepository');

class PurchaseOrders extends TableRepository {
    constructor(db) {
        super(db, 'purchase_orders');
    }

    async getPurchaseOrders(filters) {
        return this.getAll(parseFilters(filters));
    }

    async postPurchaseOrders(data) {
        return this.insert(data);
    }
}

module.exports = PurchaseOrders;
