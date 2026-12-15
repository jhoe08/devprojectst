const { TableRepository, parseFilters } = require('./TableRepository');

class PurchaseOrderProducts extends TableRepository {
    constructor(db) {
        super(db, 'po_products');
    }

    async getPurchaseOrderProducts(filters) {
        return this.getAll(parseFilters(filters));
    }

    async postPurchaseOrderProducts(rows) {
        return this.insertMany(rows);
    }
}

module.exports = PurchaseOrderProducts;
