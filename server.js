const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Data file path
const DATA_FILE = path.join(__dirname, 'data.json');

// Helper functions
function readData() {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return { users: [] };
    }
}

function writeData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Routes

// Register user
app.post('/api/register', (req, res) => {
    const { username, password } = req.body;
    const data = readData();

    if (data.users.find(user => user.username === username)) {
        return res.status(400).json({ error: 'Username already exists' });
    }

    data.users.push({ username, password, data: {} });
    writeData(data);
    res.json({ message: 'Registration successful' });
});

// Login user
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const data = readData();
    const user = data.users.find(u => u.username === username && u.password === password);

    if (user) {
        res.json({ message: 'Login successful', user: { username } });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

// Get user data
app.get('/api/user/:username/:key', (req, res) => {
    const { username, key } = req.params;
    const data = readData();
    const user = data.users.find(u => u.username === username);

    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }

    res.json({ data: user.data[key] || null });
});

// Set user data
app.post('/api/user/:username/:key', (req, res) => {
    const { username, key } = req.params;
    const { value } = req.body;
    const data = readData();
    const user = data.users.find(u => u.username === username);

    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }

    user.data[key] = value;
    writeData(data);
    res.json({ message: 'Data saved successfully' });
});

// Get all user data
app.get('/api/user/:username', (req, res) => {
    const { username } = req.params;
    const data = readData();
    const user = data.users.find(u => u.username === username);

    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }

    res.json({ data: user.data });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
