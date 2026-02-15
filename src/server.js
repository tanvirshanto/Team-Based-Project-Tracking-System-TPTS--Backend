require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const teamsRoutes = require('./routes/teams');
const projectsRoutes = require('./routes/projects');
const resourcesRoutes = require('./routes/resources');
const dashboardRoutes = require('./routes/dashboard');
const assignmentsRoutes = require('./routes/assignments');

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/teams', teamsRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/resources', resourcesRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/assignments', assignmentsRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`TPTS API running on http://localhost:${PORT}`));
