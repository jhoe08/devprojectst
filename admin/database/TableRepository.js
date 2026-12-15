const identifierPattern = /^[A-Za-z_][A-Za-z0-9_]*$/;

function parseFilters(filters) {
    if (typeof filters === 'string') {
        return JSON.parse(filters);
    }

    return filters;
}

function assertIdentifier(identifier) {
    if (!identifierPattern.test(identifier)) {
        throw new Error(`Invalid database identifier: ${identifier}`);
    }

    return `\`${identifier}\``;
}

function toDatabaseValue(value) {
    if (value === undefined) {
        return null;
    }
    if (value && typeof value === 'object' && !(value instanceof Date)) {
        return JSON.stringify(value);
    }
    return value;
}

class TableRepository {
    constructor(db, table) {
        this.db = db;
        this.table = assertIdentifier(table);
    }

    buildWhere(filters) {
        const values = [];
        const conditions = [];
        const parsedFilters = parseFilters(filters);

        if (parsedFilters === undefined || parsedFilters === null) {
            return { sql: '', values };
        }
        if (typeof parsedFilters !== 'object' || Array.isArray(parsedFilters)) {
            throw new Error('Database filters must be an object');
        }

        for (const [key, rawValue] of Object.entries(parsedFilters)) {
            const column = assertIdentifier(key);
            let value = rawValue;

            if (typeof value === 'string') {
                try {
                    const parsedValue = JSON.parse(value);
                    if (Array.isArray(parsedValue)) {
                        value = parsedValue;
                    }
                } catch (error) {
                    // A non-JSON string is an ordinary filter value.
                }
            }

            if (value === null || value === '') {
                conditions.push(`${column} IS NULL`);
            } else if (Array.isArray(value)) {
                if (value.length === 0) {
                    conditions.push('1 = 0');
                } else {
                    conditions.push(`${column} IN (${value.map(() => '?').join(', ')})`);
                    values.push(...value);
                }
            } else {
                conditions.push(`${column} = ?`);
                values.push(value);
            }
        }

        return {
            sql: conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '',
            values
        };
    }

    async getAll(filters) {
        return this.select('*', filters);
    }

    async select(columns, filters) {
        const selectedColumns = columns === '*' ? '*' : columns.split(',').map(column => assertIdentifier(column.trim())).join(', ');
        const where = this.buildWhere(filters);
        return this.db.query(`SELECT ${selectedColumns} FROM ${this.table}${where.sql}`, where.values);
    }

    async insert(data) {
        if (!data || typeof data !== 'object' || Array.isArray(data) || !Object.keys(data).length) {
            throw new Error('Database insert data must be a non-empty object');
        }

        const columns = Object.keys(data).map(assertIdentifier);
        const values = Object.values(data).map(toDatabaseValue);
        return this.db.query(
            `INSERT INTO ${this.table} (${columns.join(', ')}) VALUES (${values.map(() => '?').join(', ')})`,
            values
        );
    }

    async insertMany(rows, updateOnDuplicate = false) {
        if (!Array.isArray(rows) || rows.length === 0) {
            throw new Error('Database insert rows must be a non-empty array');
        }

        const keys = Object.keys(rows[0]);
        if (keys.length === 0 || rows.some(row => keys.some(key => !Object.prototype.hasOwnProperty.call(row, key)))) {
            throw new Error('Database insert rows must have the same columns');
        }

        const columns = keys.map(assertIdentifier);
        const rowValues = rows.map(row => keys.map(key => toDatabaseValue(row[key])));
        const placeholders = `(${keys.map(() => '?').join(', ')})`;
        const updateClause = updateOnDuplicate
            ? ` ON DUPLICATE KEY UPDATE ${columns.map(column => `${column} = VALUES(${column})`).join(', ')}`
            : '';

        return this.db.query(
            `INSERT INTO ${this.table} (${columns.join(', ')}) VALUES ${rows.map(() => placeholders).join(', ')}${updateClause}`,
            rowValues.flat()
        );
    }

    async update(data) {
        if (typeof data === 'string') {
            data = JSON.parse(data);
        }
        const { set, where } = data || {};
        if (!set || !where || !Object.keys(set).length || !Object.keys(where).length) {
            throw new Error("Database update requires non-empty 'set' and 'where' objects");
        }

        const setEntries = Object.entries(set);
        const whereEntries = Object.entries(where);
        const setSql = setEntries.map(([key]) => `${assertIdentifier(key)} = ?`);
        const whereSql = whereEntries.map(([key]) => `${assertIdentifier(key)} = ?`);
        const setValues = setEntries.map(([, value]) => typeof value === 'string' ? value.trim() : toDatabaseValue(value));
        const whereValues = whereEntries.map(([, value]) => toDatabaseValue(value));

        return this.db.query(
            `UPDATE ${this.table} SET ${setSql.join(', ')} WHERE ${whereSql.join(' AND ')}`,
            [...setValues, ...whereValues]
        );
    }

    async findOne(filters) {
        const rows = await this.getAll(filters);
        return rows[0] || null;
    }
}

module.exports = { TableRepository, parseFilters, assertIdentifier };
