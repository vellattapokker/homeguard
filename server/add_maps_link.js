import dotenv from 'dotenv';
dotenv.config();
import pool from './db.js';

try {
    await pool.query('ALTER TABLE properties ADD COLUMN IF NOT EXISTS maps_link TEXT');
    console.log('maps_link column added successfully');
} catch (err) {
    console.error('Error:', err.message);
}
await pool.end();
