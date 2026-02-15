const { Sequelize } = require('sequelize');
const config = require('../config/database.js')[process.env.NODE_ENV || 'development'];

const sequelize = new Sequelize(config.database, config.username, config.password, {
  host: config.host,
  port: config.port,
  dialect: config.dialect,
  logging: config.logging,
});

const db = {
  sequelize,
  Sequelize,
  User: require('./User')(sequelize, Sequelize),
  Team: require('./Team')(sequelize, Sequelize),
  Resource: require('./Resource')(sequelize, Sequelize),
  Project: require('./Project')(sequelize, Sequelize),
  Assignment: require('./Assignment')(sequelize, Sequelize),
  ProjectActivity: require('./ProjectActivity')(sequelize, Sequelize),
};

// Associations
db.Team.belongsTo(db.Resource, { as: 'Manager', foreignKey: 'manager_id' });
db.Resource.belongsTo(db.Team, { as: 'Team', foreignKey: 'team_id' });
db.Team.hasMany(db.Resource, { as: 'Resources', foreignKey: 'team_id' });

db.Project.belongsToMany(db.Resource, { through: db.Assignment, foreignKey: 'project_id' });
db.Resource.belongsToMany(db.Project, { through: db.Assignment, foreignKey: 'resource_id' });
db.Assignment.belongsTo(db.Project, { foreignKey: 'project_id', onDelete: 'CASCADE' });
db.Assignment.belongsTo(db.Resource, { foreignKey: 'resource_id' });
db.Project.hasMany(db.Assignment, { foreignKey: 'project_id', onDelete: 'CASCADE' });
db.Resource.hasMany(db.Assignment, { foreignKey: 'resource_id' });

db.Project.hasMany(db.ProjectActivity, { as: 'Activities', foreignKey: 'project_id', onDelete: 'CASCADE' });
db.ProjectActivity.belongsTo(db.Project, { foreignKey: 'project_id' });

module.exports = db;
