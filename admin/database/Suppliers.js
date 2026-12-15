const { TableRepository, parseFilters } = require('./TableRepository');

class Suppliers extends TableRepository {
    constructor(db) {
        super(db, 'suppliers');
    }

    async getAll(filters) {
        return super.getAll(filters);
    }

    async getSuppliers(filters) {
        return this.getAll(parseFilters(filters));
    }

    async getSupplierById(id) {
        return this.getAll({ id });
    }

    async getSuppliersById(id) {
        return id ? this.getAll({ id }) : this.getAll();
    }

    async postSuppliers(data) {
        return this.insert(data);
    }
}

module.exports = Suppliers;