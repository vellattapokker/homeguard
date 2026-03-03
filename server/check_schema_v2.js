import pool, { query } from './db.js';

async function checkSchema() {
    try {
        const res = await query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'users'
            ORDER BY column_name
        `);
        console.log(JSON.stringify(res.rows, null, 2));
    } catch (err) {
        console.error("Schema check failed:", err.message);
    } finally {
        pool.end();
    }
}

checkSchema();
