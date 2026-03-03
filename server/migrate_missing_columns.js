import pool, { query } from './db.js';

async function migrate() {
    try {
        console.log('Running migration: Add missing columns to users table...');

        // Add aadhaar_number if not exists
        await query(`
            DO $$ 
            BEGIN 
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='aadhaar_number') THEN
                    ALTER TABLE users ADD COLUMN aadhaar_number VARCHAR(255);
                END IF;
            END $$;
        `);

        // Add is_approved if not exists
        await query(`
            DO $$ 
            BEGIN 
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='is_approved') THEN
                    ALTER TABLE users ADD COLUMN is_approved BOOLEAN DEFAULT TRUE;
                END IF;
            END $$;
        `);

        // Add phone if not exists
        await query(`
            DO $$ 
            BEGIN 
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='phone') THEN
                    ALTER TABLE users ADD COLUMN phone VARCHAR(20);
                END IF;
            END $$;
        `);

        console.log('Migration completed successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err.message);
        process.exit(1);
    }
}

migrate();
