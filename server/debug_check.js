import dotenv from 'dotenv';
dotenv.config();
import pool from './db.js';

const result = await pool.query('SELECT id, username, email, role, is_approved FROM users WHERE role = $1', ['inspector']);
console.log(JSON.stringify(result.rows, null, 2));

const jobs = await pool.query('SELECT i.*, p.title FROM inspections i JOIN properties p ON i.property_id = p.id');
console.log('\nALL INSPECTIONS:', JSON.stringify(jobs.rows, null, 2));

await pool.end();
