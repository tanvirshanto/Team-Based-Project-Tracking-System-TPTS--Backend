const express = require('express');
const router = express.Router();
const db = require('../models');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// POST /api/project-activities - Add Activity
router.post('/', async (req, res) => {
    try {
        const { title, description, project_id } = req.body;
        if (!title || !description || !project_id) {
            return res.status(400).json({ error: 'title, description, and project_id are required' });
        }
        const activity = await db.ProjectActivity.create({
            title,
            description,
            project_id,
        });
        res.status(201).json(activity);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message || 'Failed to create project activity' });
    }
});

// PUT /api/project-activities/:id - Edit Activity
router.put('/:id', async (req, res) => {
    try {
        const activity = await db.ProjectActivity.findByPk(req.params.id);
        if (!activity) return res.status(404).json({ error: 'Activity not found' });

        const { title, description } = req.body;
        if (title != null) activity.title = title;
        if (description != null) activity.description = description;

        await activity.save();
        res.json(activity);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message || 'Failed to update project activity' });
    }
});

// GET /api/project-activities/project/:projectId - Get All Activities by Project ID
router.get('/project/:projectId', async (req, res) => {
    try {
        const activities = await db.ProjectActivity.findAll({
            where: { project_id: req.params.projectId },
            order: [['createdAt', 'DESC']],
        });
        res.json(activities);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch project activities' });
    }
});

module.exports = router;
