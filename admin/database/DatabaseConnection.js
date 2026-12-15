const mysql = require('mysql2/promise');

class DatabaseConnection {
    constructor() {
        this.pool = null;
    }

    async connect(config) {
        try {
            // Create a pool instead of a single connection
            this.pool = mysql.createPool({
                ...config,
                waitForConnections: true,
                connectionLimit: 10,   // adjust based on expected load
                queueLimit: 0,
                charset: "utf8mb4"
            });

            const connection = await this.pool.getConnection();
            connection.release();

            console.log('Database pool created successfully');
            return this.pool;
        } catch (err) {
            if (this.pool) {
                const pool = this.pool;
                this.pool = null;
                try {
                    await pool.end();
                } catch (cleanupError) {
                    console.error('Error closing failed database pool:', cleanupError);
                }
            }
            console.error('Database connection failed:', err);
            throw err;
        }
    }

    async disconnect() {
        if (this.pool) {
            try {
                await this.pool.end();
                console.log('Database pool closed');
            } catch (err) {
                console.error('Error closing pool:', err);
                throw err;
            }
        }
    }

    // Helper method to execute queries
    async executeQuery(sql, values = []) {
        try {
            if (!this.pool) {
                throw new Error('Database pool is not initialized. Call connect() before querying.');
            }

            const [results] = await this.pool.query(sql, values);
            return results;
        } catch (err) {
            console.error('Query failed:', err);
            throw err;
        }
    }

    async query(sql, values = []) {
        return this.executeQuery(sql, values);
    }

}

module.exports = DatabaseConnection;
