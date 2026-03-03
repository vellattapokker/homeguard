import pool from './db.js';

const runMigration = async () => {
    try {
        console.log('Running migration: Add aadhaar_number to users...');
        await pool.query(`
            ALTER TABLE users 
            ALTER COLUMN aadhaar_number TYPE VARCHAR(255);
        `);
        console.log('Migration completed successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
};

runMigration();
