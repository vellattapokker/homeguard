import pool, { query } from './db.js';

async function findOwner() {
    try {
        console.log('Finding Owners and their inspections...');

        const result = await query(`
            SELECT u.id, u.username, u.role, count(i.id) as inspection_count
            FROM users u
            LEFT JOIN properties p ON u.id = p.owner_id
            LEFT JOIN inspections i ON p.id = i.property_id
            WHERE u.role = 'owner'
            GROUP BY u.id, u.username, u.role
            HAVING count(i.id) > 0
        `);

        console.log('Owners with inspections:');
        console.table(result.rows);

        if (result.rows.length > 0) {
            const owner = result.rows[0];
            const details = await query(`
                SELECT i.id, i.status, i.inspector_id, u.username as inspector_name
                FROM inspections i
                LEFT JOIN users u ON i.inspector_id = u.id
                JOIN properties p ON i.property_id = p.id
                WHERE p.owner_id = $1
            `, [owner.id]);

            console.log(`\nInspections for ${owner.username} (ID: ${owner.id}):`);
            console.table(details.rows);
        } else {
            console.log('No owners found with inspections.');
        }

    } catch (err) {
        console.error('Error debugging:', err);
    } finally {
        pool.end();
    }
}

findOwner();
