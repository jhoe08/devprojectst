const { TableRepository, parseFilters } = require('./TableRepository');

class Activities extends TableRepository {
    constructor(db) {
        super(db, 'transid_activity');
    }

    async getAll(filters) {
        return super.getAll(filters);
    }

    async getActivities(filters) {
        return this.getAll(parseFilters(filters));
    }

    async getTransactionActivity() {
        return this.getAll();
    }

    async getTransactionActivityId(filters) {
        return this.getAll(parseFilters(filters));
    }

    async getActivityById(filters) {
        return this.getTransactionActivityId(filters);
    }

    async postTransactionActivity(data) {
        const activity = typeof data === 'string' ? JSON.parse(data) : data;
        return this.insert(activity);
    }

    async updateTransactionActivity(data) {
        return this.update(data);
    }
}

module.exports = Activities;