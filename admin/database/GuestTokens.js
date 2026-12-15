const TableRepository = require('./TableRepository').TableRepository;

class GuestTokens extends TableRepository {
    constructor(db) {
        super(db, 'guest_accounts');
    }

    async storeGuestToken(data) {
        // Check if token already exists and is active
        const existing = await this.findOne({
            guest_token: data.token,
            status: 'active'
        });

        if (existing) {
            return existing; // or return false/null depending on your logic
        }

        return this.insert({
            guest_token: data.token,
            created_at: data.created_at,
            expires_at: data.expires_at,
            status: 'active',
            metadata: JSON.stringify(data.meta)
        });
    }

    async findGuestToken(token) {
        const rows = await this.getAll({ guest_token: token });
        return rows[0] || null;
    }

    async markGuestTokenUsed(data) {
        return this.db.query(
            `UPDATE \`guest_accounts\`
             SET status = ?, expires_at = ?, metadata = ?
             WHERE guest_token = ?`,
            ['used', data.expires_at, data.meta, data.token]
        );
    }
}

module.exports = GuestTokens;
