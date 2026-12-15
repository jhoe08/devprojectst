const { TableRepository, parseFilters } = require('./TableRepository');

class DocumentActivities extends TableRepository {
    constructor(db) {
        super(db, 'documents_activity');
    }

    async getDocumentTrackerActivity(filters) {
        return this.getAll(parseFilters(filters));
    }

    async createDocumentTrackerActivity(data) {
        const activity = typeof data === 'string' ? JSON.parse(data) : data;
        return this.insert(activity);
    }

    async getDocumentTrackerActivityReplies() {
        return this.db.query(
            `SELECT COUNT(*) AS total_rows,
              SUM(CASE WHEN timetocomply IS NULL THEN 1 ELSE 0 END) AS replies
             FROM \`documents_activity\``
        );
    }
}

module.exports = DocumentActivities;
