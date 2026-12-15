const { TableRepository, parseFilters } = require('./TableRepository');

class Employees extends TableRepository {
    constructor(db) {
        super(db, 'employees');
    }

    async getEmployees(filters) {
        return this.getAll(parseFilters(filters));
    }

    async getAll(filters) {
        return super.getAll(filters);
    }

    async getById(id) {
        const result = await this.db.query('SELECT * FROM `employees` WHERE id = ?', [id]);
        return result[0] || null;
    }

    async getEmployeeById(id) {
        return this.getAll({ employeeid: id });
    }

    async retrieveEmployee(filters) {
        return this.getAll(parseFilters(filters));
    }

    async retrieveEmployeeByUsername(username) {
        return this.getAll({ username });
    }

    async getEmployeesUnderSameDivision(employeeId) {
        const result = await this.db.query(
            "SELECT JSON_UNQUOTE(JSON_EXTRACT(experience, '$.lists[0].division')) AS division FROM `employees` WHERE employeeid = ? LIMIT 1",
            [employeeId]
        );
        if (!result.length || !result[0].division) {
            return [];
        }

        return this.db.query(
            "SELECT * FROM `employees` WHERE JSON_UNQUOTE(JSON_EXTRACT(experience, '$.lists[0].division')) = ?",
            [result[0].division]
        );
    }

    async create(employeeData) {
        try {
            const { name, email, position } = employeeData;
            const newEmployee = await this.db.query(
                'INSERT INTO employees (name, email, position) VALUES (?, ?, ?)',
                [name, email, position]
            );
            return newEmployee[0] || newEmployee.insertId || newEmployee;
        } catch (error) {
            throw new Error('Error creating employee: ' + error.message);
        }
    }

    async update(id, employeeData) {
        try {
            const { name, email, position } = employeeData;
            const updatedEmployee = await this.db.query(
                'UPDATE employees SET name = ?, email = ?, position = ? WHERE id = ?',
                [name, email, position, id]
            );
            return updatedEmployee;
        } catch (error) {
            throw new Error('Error updating employee: ' + error.message);
        }
    }

    async delete(id) {
        try {
            await this.db.query('DELETE FROM employees WHERE id = ?', [id]);
            return { message: 'Employee deleted successfully' };
        } catch (error) {
            throw new Error('Error deleting employee: ' + error.message);
        }
    }

    async getEmployeeSummary() {
        const query = `
            SELECT
                COUNT(*) AS total_employees,
                AVG(salary) AS average_salary
            FROM employees
        `;
        return await this.db.executeQuery(query);
    }

    async getEmployeeByUsername(username) {
        const query = 'SELECT * FROM employees WHERE username = ?';
        const result = await this.db.executeQuery(query, [username]);
        return result[0] || null;
    }

    async retrieveGuestByToken(guestToken) {
        const query = 'SELECT * FROM guests WHERE token = ?';
        const result = await this.db.executeQuery(query, [guestToken]);
        return result[0] || null;
    }

    async amendEmployee(data) {
        const update = typeof data === 'string' ? JSON.parse(data) : data;
        if (update.set) {
            for (const key of ['experience', 'contacts', 'others']) {
                if (update.set[key] !== undefined && typeof update.set[key] !== 'string') {
                    update.set[key] = JSON.stringify(update.set[key]);
                }
            }
        }
        return TableRepository.prototype.update.call(this, update);
    }

    async postEmployees(data) {
        const employee = typeof data === 'string' ? JSON.parse(data) : data;
        return this.insert(employee);
    }

}

module.exports = Employees;