const { TableRepository, parseFilters } = require('./TableRepository');

class SupplierActivities extends TableRepository {
    constructor(db) {
        super(db, 'suppliers_activity');
    }

    async getTransactionSuppliers(filters) {
        return this.getAll(parseFilters(filters));
    }

    async postTransactionSuppliers(data) {
        const { suppliers, refid } = typeof data === 'string' ? JSON.parse(data) : data;
        const rows = suppliers.map(supplier => ({
            transaction_id: Number.parseInt(refid, 10),
            supplier_id: Number.parseInt(supplier.id, 10),
            quoted_price: Number.parseFloat(String(supplier.quoted_price).replace(/,/g, ''))
        }));
        return this.insertMany(rows, true);
    }

    async awardTransactionSupplier(data) {
        const { transaction_id, supplier_id } = typeof data === 'string' ? JSON.parse(data) : data;
        return this.update({
            set: { is_winner: true },
            where: { transaction_id, supplier_id }
        });
    }

    async getAwardedSupplier(transactionId) {
        return this.getAll({ transaction_id: transactionId, is_winner: 1 });
    }
}

module.exports = SupplierActivities;
