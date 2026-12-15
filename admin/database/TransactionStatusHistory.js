const { TableRepository } = require('./TableRepository');

class TransactionStatusHistory extends TableRepository {
    constructor(db) {
        super(db, 'transid_status_history');
    }

    async getByTransition(data) {
        const { pr_id, previous_status, new_status } = typeof data === 'string' ? JSON.parse(data) : data;
        return this.getAll({ pr_id, previous_status, new_status });
    }

    async updateStatus(data) {
        return this.update(data);
    }
}

module.exports = TransactionStatusHistory;
