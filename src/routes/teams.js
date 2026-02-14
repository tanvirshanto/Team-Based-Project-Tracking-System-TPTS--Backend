const express = require('express');
const router = express.Router();
const db = require('../models');
const { authMiddleware } = require('../middleware/auth');
const { Op } = require('sequelize');

router.use(authMiddleware);

// GET /api/teams - list all teams
router.get('/', async (req, res) => {
  try {
    const teams = await db.Team.findAll({
      include: [
        { model: db.Resource, as: 'Manager', attributes: ['id', 'name'] },
        { model: db.Resource, as: 'Resources', attributes: ['id', 'name', 'default_engaged_till'] },
      ],
      order: [['team_name', 'ASC']],
    });
    res.json(teams);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch teams' });
  }
});

// POST /api/teams
router.post('/', async (req, res) => {
  try {
    const { team_name, manager_id } = req.body;
    if (!team_name) return res.status(400).json({ error: 'team_name is required' });
    const team = await db.Team.create({
      team_name,
      manager_id: manager_id != null && manager_id !== '' ? Number(manager_id) : null,
    });
    const withIncludes = await db.Team.findByPk(team.id, {
      include: [
        { model: db.Resource, as: 'Manager', attributes: ['id', 'name'] },
        { model: db.Resource, as: 'Resources', attributes: ['id', 'name', 'default_engaged_till'] },
      ],
    });
    res.status(201).json(withIncludes || team);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Failed to create team' });
  }
});

// GET /api/teams/:teamId - get one team
router.get('/:teamId', async (req, res) => {
  try {
    const team = await db.Team.findByPk(req.params.teamId, {
      include: [
        { model: db.Resource, as: 'Manager', attributes: ['id', 'name'] },
        { model: db.Resource, as: 'Resources', attributes: ['id', 'name', 'default_engaged_till'] },
      ],
    });
    if (!team) return res.status(404).json({ error: 'Team not found' });
    res.json(team);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch team' });
  }
});

// PUT /api/teams/:teamId
router.put('/:teamId', async (req, res) => {
  try {
    const team = await db.Team.findByPk(req.params.teamId);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    const { team_name, manager_id } = req.body;
    if (team_name != null) team.team_name = team_name;
    if (manager_id !== undefined) team.manager_id = manager_id != null && manager_id !== '' ? Number(manager_id) : null;
    await team.save();
    const withIncludes = await db.Team.findByPk(team.id, {
      include: [
        { model: db.Resource, as: 'Manager', attributes: ['id', 'name'] },
        { model: db.Resource, as: 'Resources', attributes: ['id', 'name', 'default_engaged_till'] },
      ],
    });
    res.json(withIncludes || team);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Failed to update team' });
  }
});

// DELETE /api/teams/:teamId
router.delete('/:teamId', async (req, res) => {
  try {
    const team = await db.Team.findByPk(req.params.teamId);
    if (!team) return res.status(404).json({ error: 'Team not found' });
    await team.destroy();
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete team' });
  }
});

// GET /api/teams/:teamId/projects - projects where at least one assigned resource belongs to this team
router.get('/:teamId/projects', async (req, res) => {
  try {
    const { teamId } = req.params;
    const team = await db.Team.findByPk(teamId);
    if (!team) return res.status(404).json({ error: 'Team not found' });

    const projects = await db.Project.findAll({
      include: [
        {
          model: db.Resource,
          as: 'Resources',
          through: { attributes: [] },
          include: [{ model: db.Team, as: 'Team', attributes: ['id', 'team_name'] }],
          required: true,
          where: { team_id: teamId },
        },
      ],
      order: [['id', 'ASC']],
    });

    // We need ALL assignments per project (including resources from other teams) for "Responsible Dev"
    const projectIds = projects.map((p) => p.id);
    const allAssignments = await db.Assignment.findAll({
      where: { project_id: projectIds },
      include: [
        { model: db.Resource, as: 'Resource', include: [{ model: db.Team, as: 'Team', attributes: ['id', 'team_name'] }] },
      ],
    });

    const assignmentsByProject = {};
    allAssignments.forEach((a) => {
      if (!assignmentsByProject[a.project_id]) assignmentsByProject[a.project_id] = [];
      assignmentsByProject[a.project_id].push({
        id: a.Resource.id,
        name: a.Resource.name,
        team_id: a.Resource.Team?.id,
        team_name: a.Resource.Team?.team_name,
        default_engaged_till: a.Resource.default_engaged_till,
      });
    });

    const today = new Date().toISOString().slice(0, 10);
    const result = projects.map((p) => {
      const responsibleDevs = assignmentsByProject[p.id] || [];
      const engagedTillMap = {};
      responsibleDevs.forEach((r) => {
        let engagedTill = r.default_engaged_till;
        if (p.current_status === 'Dev Ongoing' && p.qa_release_date && today < p.qa_release_date) {
          engagedTill = p.qa_release_date;
        }
        if (engagedTill) engagedTillMap[r.id] = engagedTill;
      });
      return {
        id: p.id,
        jira_id: p.jira_id,
        cr_name: p.cr_name,
        current_status: p.current_status,
        start_date: p.start_date,
        qa_release_date: p.qa_release_date,
        uat_release_date: p.uat_release_date,
        live_release_date: p.live_release_date,
        particulars: p.particulars,
        estimated_effort: p.estimated_effort,
        actual_effort: p.actual_effort,
        responsible_devs: responsibleDevs,
        engaged_till_by_resource: engagedTillMap,
      };
    });

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch team projects' });
  }
});

// GET /api/teams/:teamId/summary - team members with engaged till (for manager view)
router.get('/:teamId/summary', async (req, res) => {
  try {
    const { teamId } = req.params;
    const resources = await db.Resource.findAll({
      where: { team_id: teamId },
      include: [{ model: db.Project, as: 'Projects', through: { attributes: [] }, required: false }],
    });

    const today = new Date().toISOString().slice(0, 10);
    const summary = resources.map((r) => {
      let engagedTill = r.default_engaged_till;
      const devOngoingProjects = (r.Projects || []).filter(
        (p) => p.current_status === 'Dev Ongoing' && p.qa_release_date && today < p.qa_release_date
      );
      if (devOngoingProjects.length > 0) {
        const maxQa = devOngoingProjects.reduce((max, p) => (p.qa_release_date > max ? p.qa_release_date : max), devOngoingProjects[0].qa_release_date);
        engagedTill = maxQa;
      }
      return {
        id: r.id,
        name: r.name,
        default_engaged_till: r.default_engaged_till,
        engaged_till: engagedTill,
      };
    });

    res.json(summary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch team summary' });
  }
});

module.exports = router;
