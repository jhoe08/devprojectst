const moment = require('moment');
const { TableRepository, parseFilters } = require('./TableRepository');

class Documents extends TableRepository {
    constructor(db) {
        super(db, 'documents');
    }

    async getDocumentTrackerData(filters) {
        return this.getAll(parseFilters(filters));
    }

    async createDocumentTracker(data) {
        const now = new Date();
        return this.insert({ ...data, created_at: now, updated_at: now });
    }

    async updateDocumentTrackerStatus(data) {
        return this.update(data);
    }

    async getDocumentTrackerAnalysis() {
        return this.db.query(
            `SELECT COUNT(*) AS total_rows,
              SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS draft_rows,
              SUM(CASE WHEN status = 'outgoing' THEN 1 ELSE 0 END) AS outgoing_rows
             FROM \`documents\``
        );
    }

    async getDocumentTrackerID(value) {
        if (typeof value !== 'string' || !value.includes('-')) {
            return false;
        }
        const [date, rawId] = value.split('-');
        const id = Number(rawId);
        if (!Number.isFinite(id) || !moment(date).isValid()) {
            return false;
        }
        const rows = await this.getAll({ id });
        if (!rows.length || moment(date).format('YYYYMMDD') !== moment(rows[0].created_at).format('YYYYMMDD')) {
            return false;
        }
        return JSON.stringify(rows[0]);
    }
}

module.exports = Documents;
