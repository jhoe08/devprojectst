const { TableRepository, parseFilters } = require('./TableRepository');

class Discarding extends TableRepository {
    constructor(db) {
        super(db, 'discarding');
    }

    async getListOfDiscarded(component) {
        return this.getAll(component ? { component } : undefined);
    }

    async hideToDisplay(component, id) {
        const rows = await this.getListOfDiscarded(component);
        if (rows.length) {
            let ids;
            try {
                ids = JSON.parse(rows[0].data);
            } catch (error) {
                throw new Error(`Invalid discarded IDs for component ${component}`);
            }
            if (!Array.isArray(ids)) {
                throw new Error(`Discarded IDs for component ${component} are not an array`);
            }
            if (!ids.includes(id)) {
                ids.push(id);
            }
            return this.db.query(
                'UPDATE `discarding` SET data = ? WHERE component = ?',
                [JSON.stringify(ids), component]
            );
        }
        return this.insert({ component, data: JSON.stringify([id]) });
    }
}

module.exports = Discarding;
