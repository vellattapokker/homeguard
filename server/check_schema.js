import pool, { query } from './db.js';

async function checkSchema() {
    try {
        const res = await query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'users'
        `);
        console.log("Users table columns:");
        res.rows.forEach(row => console.log(`- ${row.column_name} (${row.data_type})`));

        const tables = await query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        console.log("\nAll tables in public schema:");
        tables.rows.forEach(row => console.log(`- ${row.table_name}`));

    } catch (err) {
        console.error("Schema check failed:", err.message);
    } finally {
        pool.end();
    }
}

checkSchema();
