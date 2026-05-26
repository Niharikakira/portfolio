const express = require('express');
const cors = require('cors');
const path = require('path');
const { sequelize, Project, Skill, ContactMessage } = require('./database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static assets from public/
app.use(express.static(path.join(__dirname, 'public')));

// Simulated live stats in memory (attacks defended, simulations run)
let attacksDefendedCount = 2489;
let lunarOrbitsCompleted = 104;

// API Routes

// 1. Get all projects
app.get('/api/projects', async (req, res) => {
  try {
    const projects = await Project.findAll({
      order: [['id', 'ASC']]
    });
    res.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// 2. Get all skills
app.get('/api/skills', async (req, res) => {
  try {
    const skills = await Skill.findAll({
      order: [['proficiency_percent', 'DESC']]
    });
    res.json(skills);
  } catch (error) {
    console.error('Error fetching skills:', error);
    res.status(500).json({ error: 'Failed to fetch skills' });
  }
});

// 3. Post a new contact message
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required fields.' });
    }

    // Email regex check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    // Insert into DB
    const newMessage = await ContactMessage.create({
      name,
      email,
      subject: subject || 'No Subject',
      message
    });

    console.log(`[Contact Form Received] Name: ${name}, Email: ${email}, Subject: ${subject}`);
    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Your message has been saved in our database. I will contact you shortly.',
      data: newMessage
    });
  } catch (error) {
    console.error('Error saving contact message:', error);
    res.status(500).json({ error: 'Failed to send message. Internal server error.' });
  }
});

// 4. Get active statistics for simulation counters
app.get('/api/stats', (req, res) => {
  res.json({
    attacksDefended: attacksDefendedCount,
    lunarOrbits: lunarOrbitsCompleted
  });
});

// 5. Post action to increment blocked attacks in the real-time game
app.post('/api/stats/block-attack', (req, res) => {
  attacksDefendedCount += 1;
  res.json({
    success: true,
    attacksDefended: attacksDefendedCount
  });
});

// 6. Post action to increment orbits completed in space canvas
app.post('/api/stats/complete-orbit', (req, res) => {
  lunarOrbitsCompleted += 1;
  res.json({
    success: true,
    lunarOrbits: lunarOrbitsCompleted
  });
});

// Fallback index.html path for SPA behavior
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Database Sync and Start Server
async function startServer() {
  try {
    console.log('Validating database connection...');
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    // Sync database (without force: true to prevent clearing existing user entries)
    await sequelize.sync();
    console.log('Database schemas synced with models.');

    app.listen(PORT, () => {
      console.log(`===============================================`);
      console.log(`🚀 Server running on: http://localhost:${PORT}`);
      console.log(`✨ Portfolio is LIVE and fully integrated!`);
      console.log(`===============================================`);
    });
  } catch (error) {
    console.error('CRITICAL: Unable to start server or sync database:', error);
    process.exit(1);
  }
}

startServer();
