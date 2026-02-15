const express = require('express');
const router = express.Router();
const db = require('../models');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// POST /api/assignments - Map a resource to a project
router.post('/', async (req, res) => {
    try {
        const { project_id, resource_id } = req.body;
        if (!project_id || !resource_id) {
            return res.status(400).json({ error: 'project_id and resource_id are required' });
        }

        // Check if mapping already exists
        const existing = await db.Assignment.findOne({
            where: { project_id, resource_id }
        });

        if (existing) {
            return res.status(400).json({ error: 'Resource is already mapped to this project' });
        }

        const assignment = await db.Assignment.create({ project_id, resource_id });
        res.status(201).json(assignment);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create assignment' });
    }
});

// DELETE /api/assignments - Unmap a resource from a project
router.delete('/', async (req, res) => {
    try {
        const { project_id, resource_id } = req.body;
        if (!project_id || !resource_id) {
            return res.status(400).json({ error: 'project_id and resource_id are required' });
        }

        const deleted = await db.Assignment.destroy({
            where: { project_id, resource_id }
        });

        if (deleted === 0) {
            return res.status(404).json({ error: 'Mapping not found' });
        }

        res.json({ message: 'Resource unmapped successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete assignment' });
    }
});

// GET /api/assignments/project/:id - Get all resources for a project
router.get('/project/:id', async (req, res) => {
    try {
        const assignments = await db.Assignment.findAll({
            where: { project_id: req.params.id },
            include: [{ model: db.Resource }]
        });
        res.json(assignments);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch assignments' });
    }
});

module.exports = router;
