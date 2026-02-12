require('dotenv').config();

const express = require('express');
const fs = require('fs');
const path = require('path');

const logger = require('./middleware/logger');
const goalsRoutes = require('./routes/goals');
const { connectDB, closeDB } = require('./database/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(logger);

app.use(express.static('public'));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/about', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'about.html'));
});

app.get('/contact', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'contact.html'));
});

app.post('/contact', (req, res) => {
  try {
    const filePath = path.join(__dirname, 'submissions.json');
    let submissions = [];

    if (fs.existsSync(filePath)) {
      const fileData = fs.readFileSync(filePath, 'utf-8');
      submissions = fileData ? JSON.parse(fileData) : [];
    }

    const newSubmission = {
      name: req.body.name,
      email: req.body.email,
      message: req.body.message,
      date: new Date().toISOString(),
    };

    console.log(newSubmission);

    submissions.push(newSubmission);
    fs.writeFileSync(filePath, JSON.stringify(submissions, null, 2));
  } catch (err) {
    console.log('⚠️ Contact form save skipped (safe for production).');
  }

  res.send(`
    <h2>Thanks, ${req.body.name}! Your message has been received.</h2>
    <a href="/contact">Back to Contact</a>
  `);
});

app.use('/api/goals', goalsRoutes);

app.get('/api', (req, res) => {
  res.type('html').send(`
    <h2>LevelUpMe API</h2>
    <p>Quick test links:</p>
    <ul>
      <li><a href="/api/goals">GET /api/goals</a></li>
      <li><a href="/api/goals?category=fitness">GET /api/goals?category=fitness</a></li>
      <li><a href="/api/goals?fields=title,category,status">GET /api/goals?fields=title,category,status</a></li>
      <li><a href="/api/goals?sortBy=createdAt&order=desc">GET /api/goals?sortBy=createdAt&order=desc</a></li>
    </ul>
    <p>Use the Home page UI (/) to demonstrate CRUD for goals.</p>
  `);
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'views', '404.html'));
});

(async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🚀 LevelUpMe running: http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
})();

process.on('SIGINT', async () => {
  await closeDB();
  process.exit(0);
});
