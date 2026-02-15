const express = require('express');
const router = express.Router();
const db = require('../models');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// GET /api/projects
router.get('/', async (req, res) => {
  try {
    const projects = await db.Project.findAll({
      include: [{ model: db.Resource, through: { attributes: [] } }],
      order: [['id', 'ASC']],
    });
    res.json(projects);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// GET /api/projects/:id
router.get('/:id', async (req, res) => {
  try {
    const project = await db.Project.findByPk(req.params.id, {
      include: [{ model: db.Resource, through: { attributes: [] } }],
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

// POST /api/projects
router.post('/', async (req, res) => {
  try {
    const { cr_name, jira_id, current_status, start_date, qa_release_date, uat_release_date, live_release_date, estimated_effort, actual_effort, particulars } = req.body;
    if (!cr_name) return res.status(400).json({ error: 'cr_name is required' });
    const project = await db.Project.create({
      cr_name,
      jira_id: jira_id || null,
      current_status: current_status || 'SRS Grooming',
      start_date: start_date || null,
      qa_release_date: qa_release_date || null,
      uat_release_date: uat_release_date || null,
      live_release_date: live_release_date || null,
      estimated_effort: estimated_effort != null ? Number(estimated_effort) : null,
      actual_effort: actual_effort != null ? Number(actual_effort) : null,
      particulars: particulars || null,
    });
    res.status(201).json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Failed to create project' });
  }
});

// PUT /api/projects/:id
router.put('/:id', async (req, res) => {
  try {
    const project = await db.Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    const { cr_name, jira_id, current_status, start_date, qa_release_date, uat_release_date, live_release_date, estimated_effort, actual_effort, particulars } = req.body;
    if (cr_name != null) project.cr_name = cr_name;
    if (jira_id !== undefined) project.jira_id = jira_id || null;
    if (current_status !== undefined) project.current_status = current_status || project.current_status;
    if (start_date !== undefined) project.start_date = start_date || null;
    if (qa_release_date !== undefined) project.qa_release_date = qa_release_date || null;
    if (uat_release_date !== undefined) project.uat_release_date = uat_release_date || null;
    if (live_release_date !== undefined) project.live_release_date = live_release_date || null;
    if (estimated_effort !== undefined) project.estimated_effort = estimated_effort != null ? Number(estimated_effort) : null;
    if (actual_effort !== undefined) project.actual_effort = actual_effort != null ? Number(actual_effort) : null;
    if (particulars !== undefined) project.particulars = particulars || null;
    await project.save();
    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Failed to update project' });
  }
});

// DELETE /api/projects/:id
router.delete('/:id', async (req, res) => {
  const t = await db.sequelize.transaction();
  try {
    const project = await db.Project.findByPk(req.params.id, { transaction: t });
    if (!project) {
      await t.rollback();
      return res.status(404).json({ error: 'Project not found' });
    }

    // Manually remove assignments before deleting project
    await db.Assignment.destroy({
      where: { project_id: req.params.id },
      transaction: t
    });

    await project.destroy({ transaction: t });
    await t.commit();
    res.json({ message: 'Deleted' });
  } catch (err) {
    if (t) await t.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

module.exports = router;
