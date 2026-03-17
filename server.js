const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
app.use(cors());

// Database setup
const db = new sqlite3.Database('donations.db', (err) => {
    if (err) {
        console.error('Error connecting to database:', err);
    } else {
        console.log('Connected to SQLite database');
        createTable();
    }
});

function createTable() {
    db.run(`CREATE TABLE IF NOT EXISTS donations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fullName TEXT NOT NULL,
        gender TEXT NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        dob DATE NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        password TEXT,
        incomeSource TEXT,
        reason TEXT,
        source TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
}

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// CREATE - Submit new donation
app.post('/api/donations', async (req, res) => {
    try {
        const {
            fullName,
            gender,
            amount,
            customAmount,
            dob,
            email,
            phone,
            password,
            incomeSource,
            reason,
            source
        } = req.body;

        if (!fullName || !gender || !dob || !email || !phone) {
            return res.status(400).json({ error: 'Required fields missing' });
        }

        const finalAmount = customAmount || amount;

        const sql = `INSERT INTO donations (
            fullName, gender, amount, dob, email, phone, 
            password, incomeSource, reason, source
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        db.run(sql, [
            fullName,
            gender,
            finalAmount,
            dob,
            email,
            phone,
            password,
            incomeSource,
            reason,
            source
        ], function(err) {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }

            // Log the created donation to the terminal
            console.log('New Donation Created:');
            console.log({
                id: this.lastID,
                fullName,
                gender,
                amount: finalAmount,
                dob,
                email,
                phone,
                password,
                incomeSource,
                reason,
                source,
                createdAt: new Date().toISOString()
            });

            res.status(201).json({ 
                success: true, 
                message: 'Donation submitted successfully',
                donationId: this.lastID 
            });
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// READ - Get all donations
app.get('/api/donations', (req, res) => {
    db.all('SELECT * FROM donations', [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }

        // Log all donations to the terminal
        console.log('All Donations:');
        console.log(rows);

        res.json(rows);
    });
});

// READ - Get single donation
app.get('/api/donations/:id', (req, res) => {
    db.get('SELECT * FROM donations WHERE id = ?', [req.params.id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (!row) {
            return res.status(404).json({ error: 'Donation not found' });
        }

        // Log the retrieved donation to the terminal
        console.log('Donation Retrieved:');
        console.log(row);

        res.json(row);
    });
});

// UPDATE - Update donation
app.put('/api/donations/:id', (req, res) => {
    const {
        fullName,
        gender,
        amount,
        dob,
        email,
        phone,
        incomeSource,
        reason,
        source
    } = req.body;

    if (!fullName || !gender || !amount || !dob || !email || !phone) {
        return res.status(400).json({ error: 'Required fields missing' });
    }

    const sql = `UPDATE donations SET 
        fullName = ?, 
        gender = ?, 
        amount = ?, 
        dob = ?, 
        email = ?, 
        phone = ?, 
        incomeSource = ?, 
        reason = ?, 
        source = ?
        WHERE id = ?`;

    db.run(sql, [
        fullName,
        gender,
        amount,
        dob,
        email,
        phone,
        incomeSource,
        reason,
        source,
        req.params.id
    ], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Donation not found' });
        }

        // Log the updated donation to the terminal
        console.log('Donation Updated:');
        console.log({
            id: req.params.id,
            fullName,
            gender,
            amount,
            dob,
            email,
            phone,
            incomeSource,
            reason,
            source
        });

        res.json({ success: true, message: 'Donation updated successfully' });
    });
});

// DELETE - Delete donation
app.delete('/api/donations/:id', (req, res) => {
    db.run('DELETE FROM donations WHERE id = ?', [req.params.id], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Donation not found' });
        }

        // Log the deleted donation ID to the terminal
        console.log('Donation Deleted:');
        console.log({ id: req.params.id });

        res.json({ success: true, message: 'Donation deleted successfully' });
    });
});

// Search donations
app.get('/api/donations/search', (req, res) => {
    const { query } = req.query;
    const searchSql = `
        SELECT * FROM donations 
        WHERE fullName LIKE ? 
        OR email LIKE ? 
        OR phone LIKE ?`;
    
    const searchPattern = `%${query}%`;
    
    db.all(searchSql, [searchPattern, searchPattern, searchPattern], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }

        // Log the search query and results to the terminal
        console.log('Search Query:', query);
        console.log('Search Results:', rows);

        res.json(rows);
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err);
        } else {
            console.log('Database connection closed');
        }
        process.exit(0);
    });
});