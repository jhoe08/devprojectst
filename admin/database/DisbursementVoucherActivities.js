const { TableRepository, parseFilters } = require('./TableRepository');

class DisbursementVoucherActivities extends TableRepository {
    constructor(db) {
        super(db, 'disbursement_voucher_activities');
    }

    async getDisbursementVouchersActivity(filters) {
        return this.getAll(parseFilters(filters));
    }

    async postDisbursementVouchersActivity(data) {
        return this.insert(data);
    }
}

module.exports = DisbursementVoucherActivities;
