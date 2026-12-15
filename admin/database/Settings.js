const { TableRepository } = require('./TableRepository');

class Settings extends TableRepository {
    constructor(db) {
        super(db, 'settings');
    }

    async getSettings() {
        return this.db.query(
            'SELECT key_name, value, type, description, is_active FROM `settings` WHERE is_active = 1'
        );
    }

    async getSettingByKey(keyName) {
        const rows = await this.db.query(
            'SELECT key_name, value, type, description, is_active FROM `settings` WHERE key_name = ? AND is_active = 1',
            [keyName]
        );
        return rows[0];
    }

    async postSettingsByKey(keyName, value, type, description, isActive) {
        return this.db.query(
            `INSERT INTO \`settings\` (key_name, value, type, description, is_active)
             VALUES (?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE value = VALUES(value), type = VALUES(type),
               description = VALUES(description), is_active = VALUES(is_active)`,
            [keyName, value, type, description, isActive]
        );
    }

    async postSettings(values) {
        if (!Array.isArray(values) || !values.length) {
            throw new Error('Settings must be a non-empty array of rows');
        }

        const placeholders = values.map(() => '(?, ?, ?, ?, ?)').join(', ');
        const flatValues = values.flat();
        return this.db.query(
            `INSERT INTO \`settings\` (key_name, value, type, description, is_active)
             VALUES ${placeholders}
             ON DUPLICATE KEY UPDATE value = VALUES(value), type = VALUES(type),
               description = VALUES(description), is_active = VALUES(is_active), updated_at = CURRENT_TIMESTAMP`,
            flatValues
        );
    }

    async getFunds(source) {
        const normalized = (source || '').trim().toLowerCase();
        if (normalized === 'current') {
            return this.getSettingByKey('fund_source_current');
        }
        if (normalized === 'continuing') {
            return this.getSettingByKey('fund_source_continuing');
        }

        const [current, continuing] = await Promise.all([
            this.getSettingByKey('fund_source_current'),
            this.getSettingByKey('fund_source_continuing')
        ]);
        return JSON.stringify({ current, continuing });
    }
}

module.exports = Settings;
