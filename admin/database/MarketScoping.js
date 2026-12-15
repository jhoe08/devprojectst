const { TableRepository, parseFilters } = require('./TableRepository');

class MarketScoping extends TableRepository {
    constructor(db) {
        super(db, 'market_scoping');
    }

    async getAll(filters) {
        return super.getAll(filters);
    }

    async getById(id) {
        const result = await this.getAll({ id });
        return result[0];
    }

    async getMarketScopes(filters) {
        return this.getAll(parseFilters(filters));
    }

    async getMarketScopingByTransactionId(transactionId) {
        return this.db.query(
            'SELECT * FROM `market_scoping` WHERE JSON_CONTAINS(reference_number, CAST(? AS JSON))',
            [String(transactionId)]
        );
    }

    async postMarketScope(data) {
        const rawBudget = data.estimatedBudget;
        const [preparedByName = null, preparedByPosition = null] =
            data.preparedBy?.split(', ').map(value => value.trim()) || [];
        const [reviewedByName = null, reviewedByPosition = null] =
            data.reviewedBy?.split(', ').map(value => value.trim()) || [];
        const suppliers = data._suppliers
            ? Object.fromEntries(data._suppliers.map((supplier, index) => [supplier, data.supplier_amount[index]]))
            : [];
        const values = [
            data.projectTitle || null,
            data.refNo || null,
            Number.parseFloat(String(rawBudget || '').replace(/,/g, '')) || null,
            data.endUser || null,
            data.periodOfMarketScoping || null,
            data.expectedDateOfDelivery || null,
            JSON.stringify(data.consultations_with_suppliers) || null,
            JSON.stringify(data.participation_in_summits) || null,
            JSON.stringify(data.review_reports) || null,
            JSON.stringify(data.review_brochures) || null,
            JSON.stringify(data.price_sourcing) || null,
            JSON.stringify(data.use_philgeps_data) || null,
            data.other_activity || null,
            data.other_docs || null,
            preparedByName,
            preparedByPosition,
            data.preparedDate || null,
            data.preparedSignature || null,
            reviewedByName,
            reviewedByPosition,
            data.reviewedDate || null,
            data.reviewedSignature || null,
            JSON.stringify(suppliers)
        ];
        return this.db.query(
            `INSERT INTO \`market_scoping\` (
                project_title, reference_number, estimated_budget, end_user_unit, date_conducted,
                expected_delivery, consultations_with_suppliers, participation_in_summits,
                review_reports, review_brochures, price_sourcing, use_philgeps_data, other_activity,
                documentation, prepared_by_name, prepared_by_position, prepared_by_date,
                prepared_by_signature, reviewed_by_name, reviewed_by_position, reviewed_by_date,
                reviewed_by_signature, meta
             ) VALUES (${values.map(() => '?').join(', ')})`,
            values
        );
    }

    async archive(id) {
        console.log(id);
        return this.db.query(
            "UPDATE `market_scoping` SET meta = JSON_SET(meta, '$.archive', 1) WHERE id = ?",
            [id]
        );
    }
}

module.exports = MarketScoping;