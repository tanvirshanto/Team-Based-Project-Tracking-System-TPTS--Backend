const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Assignment = sequelize.define(
    'Assignment',
    {
      project_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: { model: 'projects', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      resource_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: { model: 'resources', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
    },
    {
      tableName: 'assignments',
      underscored: true,
      timestamps: false,
    }
  );
  return Assignment;
};
