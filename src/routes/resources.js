const express = require('express');
const router = express.Router();
const db = require('../models');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// GET /api/resources
router.get('/', async (req, res) => {
  try {
    const resources = await db.Resource.findAll({
      include: [{ model: db.Team, as: 'Team', attributes: ['id', 'team_name'] }],
      order: [['name', 'ASC']],
    });
    res.json(resources);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch resources' });
  }
});

// GET /api/resources/:id
router.get('/:id', async (req, res) => {
  try {
    const resource = await db.Resource.findByPk(req.params.id, {
      include: [{ model: db.Team, as: 'Team', attributes: ['id', 'team_name'] }],
    });
    if (!resource) return res.status(404).json({ error: 'Resource not found' });
    res.json(resource);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch resource' });
  }
});

// POST /api/resources
router.post('/', async (req, res) => {
  try {
    const { name, team_id, default_engaged_till } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const resource = await db.Resource.create({
      name,
      team_id: team_id != null && team_id !== '' ? Number(team_id) : null,
      default_engaged_till: default_engaged_till || null,
    });
    const withTeam = await db.Resource.findByPk(resource.id, {
      include: [{ model: db.Team, as: 'Team', attributes: ['id', 'team_name'] }],
    });
    res.status(201).json(withTeam || resource);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Failed to create resource' });
  }
});

// PUT /api/resources/:id
router.put('/:id', async (req, res) => {
  try {
    const resource = await db.Resource.findByPk(req.params.id);
    if (!resource) return res.status(404).json({ error: 'Resource not found' });
    const { name, team_id, default_engaged_till } = req.body;
    if (name != null) resource.name = name;
    if (team_id !== undefined) resource.team_id = team_id != null && team_id !== '' ? Number(team_id) : null;
    if (default_engaged_till !== undefined) resource.default_engaged_till = default_engaged_till || null;
    await resource.save();
    const withTeam = await db.Resource.findByPk(resource.id, {
      include: [{ model: db.Team, as: 'Team', attributes: ['id', 'team_name'] }],
    });
    res.json(withTeam || resource);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Failed to update resource' });
  }
});

// DELETE /api/resources/:id
router.delete('/:id', async (req, res) => {
  try {
    const resource = await db.Resource.findByPk(req.params.id);
    if (!resource) return res.status(404).json({ error: 'Resource not found' });
    await resource.destroy();
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete resource' });
  }
});

module.exports = router;
