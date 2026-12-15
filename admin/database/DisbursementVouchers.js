const { TableRepository, parseFilters } = require('./TableRepository');

class DisbursementVouchers extends TableRepository {
    constructor(db) {
        super(db, 'disbursement_vouchers');
    }

    async getDisbursementVouchers(filters) {
        return this.getAll(parseFilters(filters));
    }

    async postDisbursementVouchers(data) {
        return this.insert(data);
    }
}

module.exports = DisbursementVouchers;
