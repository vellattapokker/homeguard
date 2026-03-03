import pool from './db.js';
import bcrypt from 'bcryptjs';

const createAdmin = async () => {
    const email = 'admin@homeguard.com';
    const password = 'admin'; // Default password
    const username = 'Super Admin';

    try {
        console.log(`Creating admin user: ${email}...`);

        // Check if admin already exists
        const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userCheck.rows.length > 0) {
            console.log('Admin user already exists.');
            process.exit(0);
        }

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
        console.error('Error creating admin:', err);
        process.exit(1);
    }
};

createAdmin();
