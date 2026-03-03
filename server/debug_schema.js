import pool, { query } from './db.js';
import fs from 'fs';

async function checkSchema() {
    try {
        const tables = await query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);

        const schema = {};
        for (const table of tables.rows) {
            const columns = await query(`
                SELECT column_name, data_type, is_nullable
                FROM information_schema.columns 
                WHERE table_name = $1
                ORDER BY column_name
            `, [table.table_name]);
            schema[table.table_name] = columns.rows.map(row => ({
                name: row.column_name,
                type: row.data_type,
                nullable: row.is_nullable === 'YES'
            }));
        }
        fs.writeFileSync('schema_dump.json', JSON.stringify(schema, null, 2));
        console.log('Schema dumped to schema_dump.json');
    } catch (err) {
        console.error("Schema check failed:", err.message);
    } finally {
        pool.end();
    }
}

checkSchema();
