import pool, { query } from './db.js';

async function testFeedbackChat() {
    try {
        console.log('Testing Feedback and Chat API logic...');

        // 1. Get an existing inspection
        const inspectionRes = await query('SELECT * FROM inspections LIMIT 1');
        if (inspectionRes.rows.length === 0) {
            console.log('No inspections found to test with.');
            return;
        }
        const inspection = inspectionRes.rows[0];
        const ownerId = 3; // Using Super Admin ID as proxy for test
        const inspectorId = inspection.inspector_id || 1;

        console.log(`Using Inspection ID: ${inspection.id}`);

        // 2. Test Feedback Insert
        console.log('Testing feedback submission...');
        const feedbackRes = await query(
            'INSERT INTO feedback (inspection_id, owner_id, inspector_id, rating, comment, type) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [inspection.id, ownerId, inspectorId, 5, 'Great service!', 'feedback']
        );
        console.log('Feedback submitted:', feedbackRes.rows[0]);

        // 3. Test Message Insert
        console.log('Testing chat message sending...');
        const msgRes = await query(
            'INSERT INTO messages (inspection_id, sender_id, receiver_id, content) VALUES ($1, $2, $3, $4) RETURNING *',
            [inspection.id, ownerId, inspectorId, 'Hello Inspector!']
        );
        console.log('Message sent:', msgRes.rows[0]);

        // 4. Test Chat History Retrieval
        console.log('Testing chat history retrieval...');
        const historyRes = await query(
            'SELECT * FROM messages WHERE inspection_id = $1 ORDER BY created_at ASC',
            [inspection.id]
        );
        console.log(`Found ${historyRes.rows.length} messages in history.`);

        console.log('All database-level tests passed!');

    } catch (err) {
        console.error('Test failed:', err.message);
    } finally {
        pool.end();
    }
}

testFeedbackChat();
