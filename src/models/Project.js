const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Project = sequelize.define(
    'Project',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      jira_id: {
        type: DataTypes.STRING(255),
      },
      cr_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      current_status: {
        type: DataTypes.ENUM('SRS Grooming', 'Dev Ongoing', 'QA Ongoing', 'Live'),
        allowNull: false,
      },
      start_date: {
        type: DataTypes.DATEONLY,
      },
      qa_release_date: {
        type: DataTypes.DATEONLY,
      },
      uat_release_date: {
        type: DataTypes.DATEONLY,
      },
      live_release_date: {
        type: DataTypes.DATEONLY,
      },
      particulars: {
        type: DataTypes.TEXT,
      },
      estimated_effort: {
        type: DataTypes.INTEGER,
      },
      actual_effort: {
        type: DataTypes.INTEGER,
      },
    },
    {
      tableName: 'projects',
      underscored: false,
      timestamps: true,
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    }
  );
  return Project;
};
