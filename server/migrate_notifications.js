import pool from './db.js';

const migrateNotifications = async () => {
    try {
        console.log('Migrating notifications table...');

        await pool.query(`
            CREATE TABLE IF NOT EXISTS notifications (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                type VARCHAR(50) NOT NULL,
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                link VARCHAR(255),
                is_read BOOLEAN DEFAULT false,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log('Notifications table created successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Error migrating notifications table:', err);
        process.exit(1);
    }
};

migrateNotifications();
