import pool from './db.js';
import bcrypt from 'bcryptjs';

const resetUsers = async () => {
    const email = 'admin@homeguard.com';
    const password = 'admin'; // Default password
    const username = 'Super Admin';

    try {
        console.log('Clearing all users (and related data)...');

        // TRUNCATE users table with CASCADE to remove dependent records in properties/inspections
        await pool.query('TRUNCATE users CASCADE');

        console.log('Users table cleared.');
        console.log(`Creating admin user: ${email}...`);

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Insert admin
        await pool.query(
            'INSERT INTO users (username, email, password_hash, role) VALUES ($1, $2, $3, $4)',
            [username, email, passwordHash, 'admin']
        );

        console.log(`Admin user created successfully.\nEmail: ${email}\nPassword: ${password}`);
        process.exit(0);
    } catch (err) {
        console.error('Error resetting users:', err);
        process.exit(1);
    }
};

resetUsers();
