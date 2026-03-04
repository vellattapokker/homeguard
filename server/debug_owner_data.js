import pool, { query } from './db.js';

async function debugOwnerData() {
    try {
        console.log('Checking Inspections and Inspectors...');

        const ownerId = 3; // Using Super Admin ID as proxy for test

        const result = await query(`
            SELECT i.id, i.status, i.inspector_id, u.username as inspector_name
            FROM inspections i
            LEFT JOIN users u ON i.inspector_id = u.id
            JOIN properties p ON i.property_id = p.id
            WHERE p.owner_id = $1
        `, [ownerId]);

        console.log('Inspections for User 3:');
        console.table(result.rows);

        if (result.rows.every(r => !r.inspector_id)) {
            console.log('\nWARNING: None of the inspections have an inspector assigned.');
            console.log('The Chat button will NOT show up if inspector_id is NULL.');
        }

    } catch (err) {
        console.error('Error debugging:', err);
    } finally {
        pool.end();
    }
}

debugOwnerData();
