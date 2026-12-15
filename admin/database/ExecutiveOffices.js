const { TableRepository, parseFilters } = require('./TableRepository');

class ExecutiveOffices extends TableRepository {
    constructor(db) {
        super(db, 'executive_offices');
    }

    async getAll(filters) {
        return super.getAll(parseFilters(filters));
    }
}

module.exports = ExecutiveOffices;
