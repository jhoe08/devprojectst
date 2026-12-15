const { TableRepository, parseFilters } = require('./TableRepository');

const tableNames = {
    employees: 'employees',
    transid: 'transid',
    transactions: 'transid',
    transid_activity: 'transid_activity',
    transid_status_history: 'transid_status_history',
    remarks: 'remarks',
    documents: 'documents',
    documents_activity: 'documents_activity',
    notifications: 'notifications',
    settings: 'settings',
    suppliers: 'suppliers',
    suppliers_activity: 'suppliers_activity',
    market_scoping: 'market_scoping',
    market_scoping_results: 'market_scoping_results',
    purchase_orders: 'purchase_orders',
    po_products: 'po_products',
    disbursement_vouchers: 'disbursement_vouchers',
    disbursement_voucher_activities: 'disbursement_voucher_activities',
    roles: 'roles',
    guest_accounts: 'guest_accounts',
    discarding: 'discarding',
    executive_offices: 'executive_offices',
    departments: 'departments'
};

class TableAccess {
    constructor(db) {
        this.db = db;
    }

    repository(table) {
        const tableName = tableNames[table];
        if (!tableName) {
            throw new Error(`Unsupported database table: ${table}`);
        }
        return new TableRepository(this.db, tableName);
    }

    async retrieveData(table, columns = '*', filters) {
        return this.repository(table).select(columns || '*', parseFilters(filters));
    }

    async getData(table) {
        return this.repository(table).getAll();
    }

    async getDataById(table, filters) {
        return this.repository(table).getAll(parseFilters(filters));
    }

    async amendData(table, data) {
        return this.repository(table).update(data);
    }

    async getLastId(table) {
        const tableName = this.repository(table).table;
        const result = await this.db.query(
            `SELECT MAX(id) AS last_id FROM ${tableName}`
        );
        return result[0].last_id;
    }

    async archive(table, id) {
        const normalizedTable = table === 'market-scoping' ? 'market_scoping' : table;
        const tableName = this.repository(normalizedTable).table;

        console.log({ table, id })
        return this.db.query(
            `UPDATE ${tableName} SET archive = 1 WHERE id = ?`,
            [id]
        );
    }
}

module.exports = TableAccess;
