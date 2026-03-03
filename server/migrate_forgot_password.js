import { query } from './db.js';

async function migrate() {
    try {
        console.log('Starting migration: adding reset token columns to users table...');

        // Add reset_token and reset_token_expiry columns
        await query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255),
            ADD COLUMN IF NOT EXISTS reset_token_expiry TIMESTAMP
        `);

        console.log('Migration completed successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

migrate();
