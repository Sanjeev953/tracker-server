const express = require('express');
const app = express();
app.use(express.json());

// In-memory storage (simple, no database needed for now)
let pendingCommand = false;   // true = "start tracking" command waiting
let latestLocation = null;    // stores last known {lat, lng, time}

// 1. Phone polls this every 30 sec — "any command for me?"
app.get('/check', (req, res) => {
    if (pendingCommand) {
        pendingCommand = false; // reset after sending
        res.json({ command: "START_TRACKING" });
    } else {
        res.json({ command: "NONE" });
    }
});

// 2. You call this from dashboard to activate tracking
app.get('/activate', (req, res) => {
    pendingCommand = true;
    res.send("Activation command queued. Phone will receive it on next poll.");
});

// 3. Phone sends its location here once activated
app.post('/location', (req, res) => {
    const { lat, lng } = req.body;
    latestLocation = { lat, lng, time: new Date().toISOString() };
    console.log("Location received:", latestLocation);
    res.send("Location received");
});

// 4. Dashboard calls this to get latest location
app.get('/location', (req, res) => {
    if (latestLocation) {
        res.json(latestLocation);
    } else {
        res.json({ message: "No location yet" });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});