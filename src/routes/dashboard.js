const express = require('express');
const router = express.Router();
const db = require('../models');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// GET /api/dashboard/resource-engagement - all resources with engaged till and project particulars
router.get('/resource-engagement', async (req, res) => {
  try {
    const resources = await db.Resource.findAll({
      include: [
        { model: db.Team, as: 'Team', attributes: ['id', 'team_name'] },
        { model: db.Project, as: 'Projects', through: { attributes: [] }, required: false, attributes: ['id', 'cr_name', 'jira_id', 'current_status', 'particulars'] },
      ],
      order: [['name', 'ASC']],
    });

    const today = new Date().toISOString().slice(0, 10);
    const rows = resources.map((r) => {
      let engagedTill = r.default_engaged_till;
      let particular = '';
      let jiraId = '';
      let projectStatus = '';
      let projectCrName = '';
      const projects = r.Projects || [];
      if (projects.length > 0) {
        const p = projects[0];
        particular = p.particulars || '';
        jiraId = p.jira_id || '';
        projectStatus = p.current_status || '';
        projectCrName = p.cr_name || '';
        if (p.current_status === 'Dev Ongoing' && p.qa_release_date && today < p.qa_release_date) {
          engagedTill = p.qa_release_date;
        }
      }
      return {
        resourceId: r.id,
        resourceName: r.name,
        engagedTill: engagedTill || '',
        particular,
        jiraId,
        projectStatus,
        projectCrName,
      };
    });

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch resource engagement' });
  }
});

module.exports = router;
