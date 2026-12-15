const { TableRepository } = require('./TableRepository');

class Roles extends TableRepository {
    constructor(db) {
        super(db, 'roles');
    }

    async getRoles() {
        return this.getAll();
    }

    async getCurrentUserRole(employeeId, columnName = 'role_name') {
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(columnName)) {
            throw new Error('Invalid role column name');
        }
        return this.db.query(
            `SELECT \`${columnName}\` FROM \`roles\` WHERE employee_ids LIKE ?`,
            [`%${employeeId}%`]
        );
    }
}

module.exports = Roles;
