const { TableRepository, parseFilters } = require('./TableRepository');

class Departments extends TableRepository {
    constructor(db) {
        super(db, 'departments');
    }

    async getAll(filters) {
        return super.getAll(parseFilters(filters));
    }
}

module.exports = Departments;
