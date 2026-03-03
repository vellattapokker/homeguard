import pool, { query } from './db.js';

async function testProfileDb(userId) {
    try {
        console.log("Testing user ID:", userId);
        const userResult = await query('SELECT id, username, email, role, phone, aadhaar_number, created_at, is_approved FROM users WHERE id = $1', [userId]);
        if (userResult.rows.length === 0) {
            return false;
        }

        const user = userResult.rows[0];
        console.log("Found user:", user.username, "Role:", user.role);
        let stats = null;

        if (user.role === 'owner') {
            const propertiesCount = await query("SELECT COUNT(*) FROM properties WHERE owner_id = $1", [user.id]);
            const inspections = await query("SELECT i.status FROM inspections i JOIN properties p ON i.property_id = p.id WHERE p.owner_id = $1", [user.id]);
            stats = {
                totalProperties: parseInt(propertiesCount.rows[0].count) || 0,
                totalInspections: inspections.rows.length || 0,
                completedInspections: inspections.rows.filter(i => i.status === 'completed' || i.status === 'approved').length || 0
            };
        } else if (user.role === 'inspector') {
            const jobs = await query("SELECT status FROM inspections WHERE inspector_id = $1", [user.id]);
            stats = {
                totalAssigned: jobs.rows.length || 0,
                completedJobs: jobs.rows.filter(j => j.status === 'completed' || j.status === 'approved').length || 0,
                pendingJobs: jobs.rows.filter(j => j.status === 'scheduled' || j.status === 'in_progress').length || 0
            };
        } else if (user.role === 'admin') {
            const usersCount = await query("SELECT COUNT(*) FROM users");
            const propsCount = await query("SELECT COUNT(*) FROM properties");
            const inspsCount = await query("SELECT COUNT(*) FROM inspections");
            stats = {
                totalUsers: parseInt(usersCount.rows[0].count) || 0,
                totalProperties: parseInt(propsCount.rows[0].count) || 0,
                totalInspections: parseInt(inspsCount.rows[0].count) || 0
            };
        }
        console.log("Stats generated:", stats);
        return true;
    } catch (err) {
        console.error("DEBUG ERROR on user ID " + userId + ":", err.message);
        return true;
    }
}

async function testAll() {
    try {
        const users = await query('SELECT id FROM users ORDER BY id ASC');
        for (let row of users.rows) {
            await testProfileDb(row.id);
        }
    } catch (e) {
        console.error("Initial error:", e);
    } finally {
        pool.end();
    }
}

testAll();
