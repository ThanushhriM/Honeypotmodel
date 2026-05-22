const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static files (IMPORTANT for Render)
app.use(express.static(__dirname));

// Serve login page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Capture login attempts
app.post('/login', (req, res) => {
    try {
        const { username, password } = req.body;

        // Get IP address
        let ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

        // Clean IPv6 format
        if (ip && ip.includes("::ffff:")) {
            ip = ip.split("::ffff:")[1];
        }

        const userAgent = req.headers['user-agent'];
        const time = new Date().toISOString();

        const log = `
[${time}]
IP: ${ip}
Username: ${username}
Password: ${password}
User-Agent: ${userAgent}
----------------------------------------
`;

        // Save logs
        fs.appendFile('logs.txt', log, (err) => {
            if (err) {
                console.error("Logging error:", err);
            }
        });

        console.log("LOGIN ATTEMPT:", username, password, ip);

        // Fake delay (realistic behavior)
        setTimeout(() => {
            res.send("OK");
        }, 1000);

    } catch (error) {
        console.error("Error:", error);
        res.status(500).send("Server error");
    }
});

// Health check route (optional but useful for Render)
app.get('/health', (req, res) => {
    res.send("Server is running");
});

// Dynamic port (RENDER REQUIREMENT)
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🔥 Honeypot running on port ${PORT}`);
});