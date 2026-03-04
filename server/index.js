import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool, { query } from './db.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import nodemailer from 'nodemailer';
import crypto from 'crypto';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';

app.use(cors());
app.use(express.json());

// Set up static folder for serving uploaded images
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Configure Multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(process.cwd(), 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'property-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only images are allowed'));
        }
    }
});

// API Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', server_time: new Date() });
});

// Test DB Connection
app.get('/api/test-db', async (req, res) => {
    try {
        const result = await query('SELECT NOW()');
        res.json({ status: 'connected', db_time: result.rows[0].now });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database connection failed' });
    }
});

// Auth Routes
app.post('/api/register', async (req, res) => {
    try {
        const { firstName, lastName, email, phone, password, role, aadhaar } = req.body;

        // Check if user exists
        const userCheck = await query('SELECT * FROM users WHERE email = $1', [email]);
        if (userCheck.rows.length > 0) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const username = `${firstName} ${lastName}`;

        // Determine approval status
        const isApproved = role === 'inspector' ? false : true;

        // Insert user
        const newUser = await query(
            'INSERT INTO users (username, email, password_hash, role, aadhaar_number, is_approved, phone) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, username, email, role, is_approved, phone',
            [username, email, passwordHash, role || 'owner', aadhaar, isApproved, phone]
        );

        if (!isApproved) {
            return res.status(201).json({
                message: 'Registration successful. Please wait for admin approval before logging in.',
                user: newUser.rows[0]
            });
        }

        // Generate token for non-inspectors
        const token = jwt.sign({ id: newUser.rows[0].id, role: newUser.rows[0].role }, JWT_SECRET, { expiresIn: '1d' });

        res.json({ token, user: newUser.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check user
        const userResult = await query('SELECT * FROM users WHERE email = $1', [email]);
        if (userResult.rows.length === 0) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        const user = userResult.rows[0];

        // Ensure user is approved
        if (user.is_approved === false) {
            return res.status(403).json({ error: 'Account pending admin approval' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        // Generate token
        const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });

        res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Helper to create notifications
const createNotification = async (userId, type, title, message, link) => {
    try {
        await query(
            'INSERT INTO notifications (user_id, type, title, message, link) VALUES ($1, $2, $3, $4, $5)',
            [userId, type, title, message, link]
        );
    } catch (err) {
        console.error("Error creating notification:", err);
    }
};

app.post('/api/auth/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;
        const userResult = await query('SELECT * FROM users WHERE email = $1', [email]);

        if (userResult.rows.length === 0) {
            // For security, don't reveal if user exists
            return res.json({ message: 'If an account exists with that email, a reset link has been sent.' });
        }

        const user = userResult.rows[0];
        const token = crypto.randomBytes(32).toString('hex');
        const expiry = new Date(Date.now() + 3600000); // 1 hour

        await query(
            'UPDATE users SET reset_token = $1, reset_token_expiry = $2 WHERE id = $3',
            [token, expiry, user.id]
        );

        const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;

        // Configure Nodemailer
        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const mailOptions = {
            from: `"HomeGuard" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: 'Password Reset Request',
            html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2>Password Reset</h2>
                    <p>You requested a password reset for your HomeGuard account.</p>
                    <p>Click the button below to reset your password. This link will expire in 1 hour.</p>
                    <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 6px;">Reset Password</a>
                    <p>If you didn't request this, you can safely ignore this email.</p>
                </div>
            `
        };

        // For development, if SMTP not configured, log to console
        if (!process.env.EMAIL_HOST) {
            console.log('--- RESET LINK (Dev Mode) ---');
            console.log(resetLink);
            console.log('----------------------------');
        } else {
            await transporter.sendMail(mailOptions);
        }

        res.json({ message: 'If an account exists with that email, a reset link has been sent.' });
    } catch (err) {
        console.error('Forgot password error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/auth/reset-password', async (req, res) => {
    try {
        const { token, password } = req.body;

        const userResult = await query(
            'SELECT * FROM users WHERE reset_token = $1 AND reset_token_expiry > NOW()',
            [token]
        );

        if (userResult.rows.length === 0) {
            return res.status(400).json({ error: 'Invalid or expired reset token' });
        }

        const user = userResult.rows[0];

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        await query(
            'UPDATE users SET password_hash = $1, reset_token = NULL, reset_token_expiry = NULL WHERE id = $2',
            [passwordHash, user.id]
        );

        res.json({ message: 'Password reset successfully. You can now login with your new password.' });
    } catch (err) {
        console.error('Reset password error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Middleware for protected routes
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

app.get('/api/me', authenticateToken, async (req, res) => {
    try {
        const userResult = await query('SELECT id, username, email, role FROM users WHERE id = $1', [req.user.id]);
        res.json(userResult.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Profile Routes
app.get('/api/profile', authenticateToken, async (req, res) => {
    try {
        const userResult = await query('SELECT id, username, email, role, phone, aadhaar_number, created_at, is_approved FROM users WHERE id = $1', [req.user.id]);
        if (userResult.rows.length === 0) return res.status(404).json({ error: 'User not found' });

        const user = userResult.rows[0];
        let stats = null;

        if (user.role === 'owner') {
            const propertiesCount = await query('SELECT COUNT(*) FROM properties WHERE owner_id = $1', [user.id]);
            const inspections = await query('SELECT i.status FROM inspections i JOIN properties p ON i.property_id = p.id WHERE p.owner_id = $1', [user.id]);

            stats = {
                totalProperties: parseInt(propertiesCount.rows[0].count) || 0,
                totalInspections: inspections.rows.length || 0,
                completedInspections: inspections.rows.filter(item => item.status === 'completed' || item.status === 'approved').length || 0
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

        res.json({ ...user, stats });
    } catch (err) {
        console.error("Error fetching profile:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.put('/api/profile', authenticateToken, async (req, res) => {
    try {
        const { username, email, phone } = req.body;

        const result = await query(
            'UPDATE users SET username = $1, email = $2, phone = $3 WHERE id = $4 RETURNING id, username, email, role, phone, aadhaar_number, created_at, is_approved',
            [username, email, phone, req.user.id]
        );

        if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });

        res.json(result.rows[0]);
    } catch (err) {
        console.error("Error updating profile:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Common Upload Route
app.post('/api/upload', authenticateToken, upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        // Return relative path that can be served directly
        const fileUrl = `/uploads/${req.file.filename}`;

        res.json({ url: fileUrl });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Image upload failed' });
    }
});

// Owner Routes
const authenticateOwner = (req, res, next) => {
    authenticateToken(req, res, () => {
        if (req.user.role !== 'owner' && req.user.role !== 'admin') return res.sendStatus(403);
        next();
    });
};

app.get('/api/owner/stats', authenticateOwner, async (req, res) => {
    try {
        const ownerId = req.user.id;

        const propertiesCount = await query("SELECT COUNT(*) FROM properties WHERE owner_id = $1", [ownerId]);
        const upcomingChecks = await query(`
            SELECT COUNT(*) FROM inspections i 
            JOIN properties p ON i.property_id = p.id 
            WHERE p.owner_id = $1 AND (i.status = 'scheduled' OR i.status = 'review_pending')
        `, [ownerId]);

        const allReports = await query(`
            SELECT i.report_data FROM inspections i
            JOIN properties p ON i.property_id = p.id
            WHERE p.owner_id = $1 AND i.report_data IS NOT NULL
        `, [ownerId]);

        let issuesFound = 0;
        allReports.rows.forEach(row => {
            const data = row.report_data;
            if (data && typeof data === 'object') {
                Object.values(data).forEach(section => {
                    if (Array.isArray(section)) {
                        section.forEach(item => {
                            if (item.status === 'fail' || item.status === 'critical') issuesFound++;
                        });
                    }
                });
            }
        });

        res.json({
            properties: parseInt(propertiesCount.rows[0].count),
            upcomingChecks: parseInt(upcomingChecks.rows[0].count),
            issuesFound
        });
    } catch (err) {
        console.error("Error fetching owner stats:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/owner/inspections', authenticateOwner, async (req, res) => {
    try {
        const ownerId = req.user.id;
        const result = await query(`
            SELECT 
                i.id, 
                p.title as property, 
                'Inspection' as type, 
                i.status, 
                i.scheduled_date as date,
                i.report_data,
                i.inspector_id,
                u.username as inspector_name
            FROM inspections i
            JOIN properties p ON i.property_id = p.id
            LEFT JOIN users u ON i.inspector_id = u.id
            WHERE p.owner_id = $1
            ORDER BY i.created_at DESC
        `, [ownerId]);
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching owner inspections:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/owner/activity', authenticateOwner, async (req, res) => {
    try {
        const ownerId = req.user.id;
        const result = await query(`
            SELECT 
                i.id, 
                p.title as property, 
                'Inspection' as type, 
                i.status, 
                i.scheduled_date as date,
                i.inspector_id
            FROM inspections i
            JOIN properties p ON i.property_id = p.id
            WHERE p.owner_id = $1
            ORDER BY i.created_at DESC
            LIMIT 5
        `, [ownerId]);
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching owner activity:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/owner/properties', authenticateOwner, async (req, res) => {
    try {
        const ownerId = req.user.id;
        const { title, address, description, propertyType, city, pincode, mapsLink, imageUrl } = req.body;

        const fullAddress = `${address}, ${city} - ${pincode}${mapsLink ? ` (${mapsLink})` : ''}`;

        const newProperty = await query(
            'INSERT INTO properties (owner_id, title, address, description, image_url, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [ownerId, title || 'Untitled', fullAddress, propertyType || 'House', imageUrl || '', 'pending']
        );

        res.json(newProperty.rows[0]);
    } catch (err) {
        console.error("Error adding property:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/owner/properties', authenticateOwner, async (req, res) => {
    try {
        const ownerId = req.user.id;
        const result = await query(`
            SELECT 
                p.id, p.title, p.address, p.description, p.image_url, p.status, p.created_at, p.maps_link, p.latitude, p.longitude,
                COUNT(i.id) as inspection_count,
                COUNT(CASE WHEN i.status = 'completed' OR i.status = 'approved' THEN 1 END) as completed_count
            FROM properties p
            LEFT JOIN inspections i ON p.id = i.property_id
            WHERE p.owner_id = $1
            GROUP BY p.id
            ORDER BY p.created_at DESC
        `, [ownerId]);
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching owner properties:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.put('/api/owner/properties/:id', authenticateOwner, async (req, res) => {
    try {
        const ownerId = req.user.id;
        const { title, address, description, mapsLink, latitude, longitude } = req.body;

        const result = await query(
            'UPDATE properties SET title = $1, address = $2, description = $3, maps_link = $4, latitude = $5, longitude = $6 WHERE id = $7 AND owner_id = $8 RETURNING *',
            [title, address, description, mapsLink || null, latitude || null, longitude || null, req.params.id, ownerId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Property not found or not owned by you' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error("Error updating property:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Owner schedules an inspection request
app.post('/api/owner/schedule', authenticateOwner, async (req, res) => {
    try {
        const ownerId = req.user.id;
        const { propertyId, preferredDate, preferredTime, packageType, accessInstructions } = req.body;

        if (!propertyId || !preferredDate) {
            return res.status(400).json({ error: 'Property and preferred date are required.' });
        }

        // Verify the property belongs to this owner
        const propCheck = await query('SELECT id FROM properties WHERE id = $1 AND owner_id = $2', [propertyId, ownerId]);
        if (propCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Property not found or does not belong to you.' });
        }

        // Combine date and time into a timestamp
        const scheduledDate = preferredTime
            ? new Date(`${preferredDate}T${preferredTime}`)
            : new Date(preferredDate);

        const newInspection = await query(
            `INSERT INTO inspections (property_id, scheduled_date, status, report_data)
             VALUES ($1, $2, 'scheduled', $3) RETURNING *`,
            [
                propertyId,
                scheduledDate,
                JSON.stringify({ packageType: packageType || 'basic', accessInstructions: accessInstructions || '' })
            ]
        );

        // Update property status
        await query('UPDATE properties SET status = $1 WHERE id = $2', ['inspection_scheduled', propertyId]);

        res.status(201).json(newInspection.rows[0]);
    } catch (err) {
        console.error("Error scheduling inspection:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Inspector Routes
const authenticateInspector = (req, res, next) => {
    authenticateToken(req, res, () => {
        if (req.user.role !== 'inspector' && req.user.role !== 'admin') return res.sendStatus(403);
        next();
    });
};

// Inspector updates their live location
app.put('/api/inspector/location', authenticateInspector, async (req, res) => {
    try {
        const { latitude, longitude } = req.body;
        await query(
            'UPDATE users SET last_latitude = $1, last_longitude = $2, location_updated_at = NOW() WHERE id = $3',
            [latitude, longitude, req.user.id]
        );
        res.json({ success: true });
    } catch (err) {
        console.error("Error updating inspector location:", err);
        res.status(500).json({ error: 'Server error' });
    }
});


app.get('/api/inspector/jobs', authenticateInspector, async (req, res) => {
    try {
        const inspectorId = req.user.id;

        // Fetch jobs for the currently authenticated inspector
        const result = await query(`
            SELECT 
                i.id, 
                p.title as property, 
                p.address,
                p.maps_link,
                p.latitude,
                p.longitude,
                i.status, 
                i.scheduled_date
            FROM inspections i
            JOIN properties p ON i.property_id = p.id
            WHERE i.inspector_id = $1
            ORDER BY i.scheduled_date ASC
        `, [inspectorId]);

        // Format the date for the frontend
        const formattedJobs = result.rows.map(job => ({
            ...job,
            date: job.scheduled_date ? new Date(job.scheduled_date).toLocaleString('en-US', {
                weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            }) : 'Not Scheduled'
        }));

        res.json(formattedJobs);
    } catch (err) {
        console.error("Error fetching inspector jobs:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Admin Routes
const authenticateAdmin = (req, res, next) => {
    authenticateToken(req, res, () => {
        if (!req.user || req.user.role !== 'admin') {
            return res.sendStatus(403);
        }
        next();
    });
};

// Admin gets all inspector locations
app.get('/api/admin/inspectors/locations', authenticateAdmin, async (req, res) => {
    try {
        const result = await query(`
            SELECT id, username, email, last_latitude, last_longitude, location_updated_at
            FROM users
            WHERE role = 'inspector' AND is_approved = true AND last_latitude IS NOT NULL
            ORDER BY location_updated_at DESC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching inspector locations:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Admin notifications — unassigned booking requests
app.get('/api/admin/notifications', authenticateAdmin, async (req, res) => {
    try {
        const result = await query(`
            SELECT i.id, p.title as property, o.username as owner_name, i.scheduled_date, i.created_at
            FROM inspections i
            JOIN properties p ON i.property_id = p.id
            JOIN users o ON p.owner_id = o.id
            WHERE i.inspector_id IS NULL
            ORDER BY i.created_at DESC
        `);
        res.json({ count: result.rows.length, items: result.rows });
    } catch (err) {
        console.error("Error fetching notifications:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/admin/stats', authenticateAdmin, async (req, res) => {
    try {
        const usersCount = await query("SELECT COUNT(*) FROM users");
        const pendingReports = await query("SELECT COUNT(*) FROM inspections WHERE status = 'scheduled' OR status = 'review_pending'");
        const completedChecks = await query("SELECT COUNT(*) FROM inspections WHERE status = 'completed' OR status = 'approved'");

        // Count red flag issues by querying report_data JSON
        const allReports = await query("SELECT report_data FROM inspections WHERE report_data IS NOT NULL");
        let redFlags = 0;

        allReports.rows.forEach(row => {
            let data = row.report_data;
            try {
                if (typeof data === 'string') {
                    data = JSON.parse(data);
                }
            } catch (e) {
                // If parsing fails, just ignore this row
                return;
            }

            if (data && typeof data === 'object') {
                Object.values(data).forEach(section => {
                    if (Array.isArray(section)) {
                        section.forEach(item => {
                            if (item.status === 'fail' || item.status === 'critical') redFlags++;
                        });
                    }
                });
            }
        });

        res.json({
            totalUsers: parseInt(usersCount.rows[0].count),
            pendingReports: parseInt(pendingReports.rows[0].count),
            completedChecks: parseInt(completedChecks.rows[0].count),
            redFlags
        });
    } catch (err) {
        console.error("Error fetching stats:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/admin/inspections', authenticateAdmin, async (req, res) => {
    try {
        const result = await query(`
            SELECT 
                i.id, 
                p.title as property, 
                u.username as inspector, 
                i.status, 
                i.scheduled_date as date,
                o.username as owner_name,
                i.report_data
            FROM inspections i
            JOIN properties p ON i.property_id = p.id
            LEFT JOIN users u ON i.inspector_id = u.id
            JOIN users o ON p.owner_id = o.id
            ORDER BY i.created_at DESC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching inspections:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/admin/inspections/:id', authenticateAdmin, async (req, res) => {
    try {
        const result = await query(`
            SELECT 
                i.*, 
                p.title as property_title, 
                p.address as property_address,
                u.username as inspector_name,
                o.username as owner_name
            FROM inspections i
            JOIN properties p ON i.property_id = p.id
            LEFT JOIN users u ON i.inspector_id = u.id
            JOIN users o ON p.owner_id = o.id
            WHERE i.id = $1
        `, [req.params.id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Inspection not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error("Error fetching inspection details:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/admin/inspectors/pending', authenticateAdmin, async (req, res) => {
    try {
        const result = await query(`
            SELECT id, username, email, aadhaar_number, created_at 
            FROM users 
            WHERE role = 'inspector' AND is_approved = false
            ORDER BY created_at DESC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching pending inspectors:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.put('/api/admin/inspectors/:id/approve', authenticateAdmin, async (req, res) => {
    try {
        const result = await query(
            'UPDATE users SET is_approved = true WHERE id = $1 AND role = $2 RETURNING id, username, email',
            [req.params.id, 'inspector']
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Inspector not found or already approved' });
        }

        res.json({ message: 'Inspector approved successfully', inspector: result.rows[0] });
    } catch (err) {
        console.error("Error approving inspector:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/admin/users', authenticateAdmin, async (req, res) => {
    try {
        const result = await query(`
            SELECT id, username, email, role, phone, is_approved, created_at 
            FROM users 
            ORDER BY created_at DESC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching all users:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.patch('/api/admin/users/:id/role', authenticateAdmin, async (req, res) => {
    try {
        const { role } = req.body;
        if (!['owner', 'inspector', 'admin'].includes(role)) {
            return res.status(400).json({ error: 'Invalid role' });
        }

        // Prevent changing own role if critical
        if (req.params.id === req.user.id.toString() && role !== 'admin') {
            return res.status(400).json({ error: 'You cannot demote yourself from admin.' });
        }

        const result = await query(
            'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, username, role',
            [role, req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ message: 'Role updated successfully', user: result.rows[0] });
    } catch (err) {
        console.error("Error updating user role:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.delete('/api/admin/users/:id', authenticateAdmin, async (req, res) => {
    try {
        // Prevent deleting oneself
        if (req.params.id === req.user.id.toString()) {
            return res.status(400).json({ error: 'You cannot delete your own admin account.' });
        }

        const result = await query('DELETE FROM users WHERE id = $1 RETURNING id', [req.params.id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ message: 'User deleted successfully' });
    } catch (err) {
        console.error("Error deleting user:", err);
        res.status(500).json({ error: 'Cannot delete. User is tied to restricted records.' });
    }
});

app.put('/api/admin/inspections/:id/approve', authenticateAdmin, async (req, res) => {
    try {
        const result = await query(
            'UPDATE inspections SET status = $1 WHERE id = $2 RETURNING *',
            ['approved', req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Inspection not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error("Error approving inspection:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Allocation Routes
app.get('/api/admin/properties', authenticateAdmin, async (req, res) => {
    try {
        const result = await query(`
            SELECT p.id, p.title, p.address, p.status, p.owner_id, u.username as owner_name
            FROM properties p
            JOIN users u ON p.owner_id = u.id
            ORDER BY p.created_at DESC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching properties:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/api/admin/inspectors/approved', authenticateAdmin, async (req, res) => {
    try {
        const result = await query(`
            SELECT id, username, email 
            FROM users 
            WHERE role = 'inspector' AND is_approved = true
            ORDER BY username ASC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching approved inspectors:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Assign inspector to an existing (owner-scheduled) inspection
app.put('/api/admin/inspections/:id/assign', authenticateAdmin, async (req, res) => {
    try {
        const { inspectorId } = req.body;
        if (!inspectorId) {
            return res.status(400).json({ error: 'Inspector is required.' });
        }

        const result = await query(
            'UPDATE inspections SET inspector_id = $1 WHERE id = $2 RETURNING *',
            [inspectorId, req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Inspection not found.' });
        }

        // Notify Inspector
        await createNotification(
            inspectorId,
            'assignment',
            'New Work Allocated',
            'You have been assigned a new property inspection.',
            `/inspector`
        );

        res.json(result.rows[0]);
    } catch (err) {
        console.error("Error assigning inspector:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Feedback and Chat Routes

// Feedback submission
app.post('/api/feedback', authenticateToken, async (req, res) => {
    try {
        const { inspectionId, inspectorId, rating, comment, type } = req.body;
        const ownerId = req.user.id;

        const result = await query(
            'INSERT INTO feedback (inspection_id, owner_id, inspector_id, rating, comment, type) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [inspectionId, ownerId, inspectorId, rating, comment, type || 'feedback']
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error("Error submitting feedback:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get feedback for an inspector
app.get('/api/feedback/inspector/:id', authenticateToken, async (req, res) => {
    try {
        const result = await query(`
            SELECT f.*, u.username as owner_name 
            FROM feedback f
            JOIN users u ON f.owner_id = u.id
            WHERE f.inspector_id = $1
            ORDER BY f.created_at DESC
        `, [req.params.id]);
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching feedback:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Chat: Get messages for an inspection
app.get('/api/chat/:inspectionId', authenticateToken, async (req, res) => {
    try {
        const { inspectionId } = req.params;
        const userId = req.user.id;

        // Verify user is part of this inspection (owner, inspector, or admin)
        const checkResult = await query(`
            SELECT i.id, p.owner_id, i.inspector_id 
            FROM inspections i
            JOIN properties p ON i.property_id = p.id
            WHERE i.id = $1
        `, [inspectionId]);

        if (checkResult.rows.length === 0) {
            return res.status(404).json({ error: 'Inspection not found' });
        }

        const inspection = checkResult.rows[0];
        if (req.user.role !== 'admin' && userId !== inspection.owner_id && userId !== inspection.inspector_id) {
            return res.sendStatus(403);
        }

        const result = await query(`
            SELECT m.*, u.username as sender_name 
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.inspection_id = $1
            ORDER BY m.created_at ASC
        `, [inspectionId]);

        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching chat messages:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Chat: Send message
app.post('/api/chat/:inspectionId', authenticateToken, async (req, res) => {
    try {
        const { inspectionId } = req.params;
        const { content, receiverId } = req.body;
        const senderId = req.user.id;

        // Verify user is part of this inspection
        const checkResult = await query(`
            SELECT i.id, p.owner_id, i.inspector_id 
            FROM inspections i
            JOIN properties p ON i.property_id = p.id
            WHERE i.id = $1
        `, [inspectionId]);

        if (checkResult.rows.length === 0) {
            return res.status(404).json({ error: 'Inspection not found' });
        }

        const inspection = checkResult.rows[0];
        if (req.user.role !== 'admin' && senderId !== inspection.owner_id && senderId !== inspection.inspector_id) {
            return res.sendStatus(403);
        }

        // Determine receiverId if not provided
        let targetReceiverId = receiverId;
        if (!targetReceiverId) {
            targetReceiverId = (senderId === inspection.owner_id) ? inspection.inspector_id : inspection.owner_id;
        }

        if (!targetReceiverId) {
            return res.status(400).json({ error: 'Receiver not identified. Inspector might not be assigned yet.' });
        }

        const result = await query(
            'INSERT INTO messages (inspection_id, sender_id, receiver_id, content) VALUES ($1, $2, $3, $4) RETURNING *',
            [inspectionId, senderId, targetReceiverId, content]
        );

        // Notify Receiver
        await createNotification(
            targetReceiverId,
            'chat',
            'New Message',
            `${req.user.username} sent you a message regarding ${inspection.property_title || 'an inspection'}`,
            null // Chat is handled in dashboard modals
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error("Error sending message:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Notification Endpoints
app.get('/api/notifications', authenticateToken, async (req, res) => {
    try {
        const result = await query(
            'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error("Error fetching notifications:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.patch('/api/notifications/:id/read', authenticateToken, async (req, res) => {
    try {
        await query(
            'UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2',
            [req.params.id, req.user.id]
        );
        res.json({ message: 'Notification marked as read' });
    } catch (err) {
        console.error("Error marking notification as read:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.delete('/api/notifications/:id', authenticateToken, async (req, res) => {
    try {
        await query(
            'DELETE FROM notifications WHERE id = $1 AND user_id = $2',
            [req.params.id, req.user.id]
        );
        res.json({ message: 'Notification deleted' });
    } catch (err) {
        console.error("Error deleting notification:", err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
