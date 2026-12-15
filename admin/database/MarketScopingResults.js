const { TableRepository, parseFilters } = require('./TableRepository');

class MarketScopingResults extends TableRepository {
    constructor(db) {
        super(db, 'market_scoping_results');
    }

    async getMarketScopesResults(filters) {
        return this.getAll(parseFilters(filters));
    }

    async postMarketScopeResults(data) {
        const { scoping_id, results, document_reference } = data;
        const result = await this.insert({
            scoping_id,
            results: JSON.stringify(results),
            document_reference
        });
        return { success: true, insertId: result.insertId, affectedRows: result.affectedRows };
    }
}

module.exports = MarketScopingResults;
