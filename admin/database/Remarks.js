const moment = require('moment');
const { TableRepository, parseFilters, assertIdentifier } = require('./TableRepository');

function convertDate(date, hours) {
    return moment(date).add(hours || 0, process.env.TEST_UNIT).format('YYYY-MM-DD HH:mm:ss');
}

class Remarks extends TableRepository {
    constructor(db) {
        super(db, 'remarks');
    }

    async getRemarks(filters) {
        return this.getAll(parseFilters(filters));
    }

    async getRemarksByRefid(id) {
        return this.db.query(
            `SELECT remarks.*, employees.*
             FROM \`remarks\` AS remarks
             JOIN \`employees\` AS employees ON remarks.user = employees.username
             WHERE remarks.refid = ?`,
            [id]
        );
    }

    async getDataFromLast7Days(column) {
        const safeColumn = assertIdentifier(column);
        return this.db.query(
            `SELECT * FROM \`remarks\` WHERE ${safeColumn} >= CURDATE() - INTERVAL 7 DAY`
        );
    }

    async postRemarks(data) {
        const remark = typeof data === 'string' ? JSON.parse(data) : { ...data };
        if (remark.dueDate) {
            remark.dueDate = convertDate(new Date(), remark.dueDate);
        }
        return this.insert(remark);
    }

    async createRemarks(message, user) {
        return this.db.query('INSERT INTO `remarks` (message, user) VALUES (?, ?)', [message, user]);
    }

    async putRemarks(data) {
        return this.postRemarks(data);
    }
}

module.exports = Remarks;
