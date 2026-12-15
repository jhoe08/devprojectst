const DatabaseConnection = require('./DatabaseConnection');
const { TableRepository, parseFilters } = require('./TableRepository');

const sanitizeTransactionData = rows => rows.map(row => ({
    ...row,
    prepared_by: row.prepared_by === 'undefined' || row.prepared_by == null ? null : row.prepared_by
}));

class Transactions extends TableRepository {
    constructor(db) {
        super(db, 'transid');
    }

    async connect(config) {
        if (!this.db) {
            this.db = new DatabaseConnection();
        }
        await this.db.connect(config);
    }

    async getAll(filters) {
        return super.getAll(filters);
    }

    async getAllTransactions() {
        const query = 'SELECT * FROM transid';
        return await this.db.executeQuery(query);
    }

    async getById(id) {
        const query = 'SELECT * FROM transid WHERE product_id = ?';
        return await this.db.executeQuery(query, [id]);
    }

    async getTransactions(filters) {
        return sanitizeTransactionData(await this.getAll(parseFilters(filters)));
    }

    async getByPreparedByName(name) {
        return sanitizeTransactionData(await this.db.query(
            "SELECT * FROM `transid` WHERE JSON_UNQUOTE(JSON_EXTRACT(prepared_by, '$.name')) = ?",
            [name]
        ));
    }

    async getTransactionById(id) {
        return sanitizeTransactionData(await this.getAll({ product_id: id }));
    }

    async getPurchaseRequests(filters) {
        return this.getAll(parseFilters(filters));
    }

    async getTransactionByQRCode(value) {
        if (typeof value !== 'string' || !value.includes('-')) {
            return [];
        }
        const id = Number(value.split('-')[1]);
        if (!Number.isFinite(id)) {
            return [];
        }
        return this.getTransactionById(id);
    }

    async postTransactions(data) {
        const transaction = { ...data };
        for (const key of ['fund_source', 'remarks', 'prepared_by']) {
            if (transaction[key] !== undefined && typeof transaction[key] !== 'string') {
                transaction[key] = JSON.stringify(transaction[key]);
            }
        }
        transaction.pr_date = new Date();
        return this.insert(transaction);
    }

    async putTransactions(data) {
        const update = typeof data === 'string' ? JSON.parse(data) : data;
        if (!update || !update.set || !Object.keys(update.set).length || !update.where || !Object.keys(update.where).length) {
            return false;
        }
        return this.update(update);
    }

    async updateTransactionCodes(data) {
        const { transid, code } = typeof data === 'string' ? JSON.parse(data) : data;
        const rows = await this.db.query('SELECT trans_code FROM `transid` WHERE product_id = ?', [transid]);
        if (rows.length) {
            let codes = rows[0].trans_code;
            if (typeof codes === 'string') {
                try {
                    codes = JSON.parse(codes);
                } catch (error) {
                    codes = codes ? [codes] : [];
                }
            }
            if (!Array.isArray(codes)) {
                codes = codes == null ? [] : [codes];
            }
            if (!codes.includes(code)) {
                codes.push(code);
            }
            await this.db.query('UPDATE `transid` SET trans_code = ? WHERE product_id = ?', [JSON.stringify(codes), transid]);
        }
        return 'Operation successful';
    }

    async getByIds(ids) {
        try {
            if (typeof ids === 'string') {
                ids = JSON.parse(ids);
            }

            ids = Array.isArray(ids) ? ids : [ids];

            if (!ids.length) {
                return [];
            }

            const placeholders = ids.map(() => '?').join(', ');
            const query = `
            SELECT *
            FROM transid
            WHERE product_id IN (${placeholders})
        `;

            return await this.db.executeQuery(query, ids);
        } catch (err) {
            console.error('Invalid ids:', ids, err);
            return [];
        }
    }


    async createTransaction(data) {
        const query = 'INSERT INTO transid (amount, description, date) VALUES (?, ?, ?)';
        return await this.db.executeQuery(query, [data.amount, data.description, data.date]);
    }

    async updateTransaction(id, data) {
        const query = 'UPDATE transid SET amount = ?, description = ?, date = ? WHERE id = ?';
        return await this.db.executeQuery(query, [data.amount, data.description, data.date, id]);
    }

    async updateTransactionFields(id, fields) {
        const updates = [];
        const values = [];

        for (const [key, value] of Object.entries(fields)) {
            updates.push(`${key} = ?`);
            values.push(value);
        }
        const query = `UPDATE transid SET ${updates.join(', ')} WHERE id = ?`;
        values.push(id);
        return await this.db.executeQuery(query, values);
    }

    async patchTransaction(id, data) {
        const updates = [];
        const values = [];

        if (data.amount !== undefined) {
            updates.push('amount = ?');
            values.push(data.amount);
        }
        if (data.description !== undefined) {
            updates.push('description = ?');
            values.push(data.description);
        }
        if (data.date !== undefined) {
            updates.push('date = ?');
            values.push(data.date);
        }

        if (updates.length === 0) {
            throw new Error('No fields to update');
        }

        const query = `UPDATE transactions SET ${updates.join(', ')} WHERE id = ?`;
        values.push(id);

        return await this.db.executeQuery(query, values);
    }

    async deleteTransaction(id) {
        const query = 'DELETE FROM transid WHERE id = ?';
        return await this.db.executeQuery(query, [id]);
    }


    // Others

    async getTotalApprovedBudget() {
        const query = 'SELECT SUM(approved_budget) as total FROM transid';
        const result = await this.db.executeQuery(query);
        return result[0].total || 0;
    }

    async countPerPRClassification() {
        const query = `
      WITH classificationList AS (
          SELECT DISTINCT pr_classification
          FROM transid
      )
      SELECT
          c.pr_classification,
          COUNT(t.pr_classification) AS item_count
      FROM
          classificationList c
      JOIN
          transid t ON c.pr_classification = t.pr_classification
      GROUP BY
          c.pr_classification
      ORDER BY
          c.pr_classification;`

        return await this.db.executeQuery(query);
    }

    async countPerProcurementType() {
        const query = 'SELECT procurement_type, COUNT(*) as count FROM transid GROUP BY procurement_type';
        return await this.db.executeQuery(query);
    }

    async cardsData() {
        const totalBudget = await this.getTotalApprovedBudget();
        const prClassifications = await this.countPerPRClassification();
        const procurementTypes = await this.countPerProcurementType();

        // console.log({
        //     totalBudget,
        //     prClassifications,
        //     procurementTypes
        // })

        return {
            // totalBudget,
            prClassifications,
            procurementTypes
        };
    }

    async getDataFromLast7Days(field1, field2) {
        const query = `SELECT ${field1}, ${field2} FROM transid WHERE pr_date >= DATE_SUB(NOW(), INTERVAL 7 DAY)`;
        return await this.db.executeQuery(query);
    }

}

module.exports = Transactions;