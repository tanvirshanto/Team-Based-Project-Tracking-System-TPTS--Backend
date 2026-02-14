const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Resource = sequelize.define(
    'Resource',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      team_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'teams', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      default_engaged_till: {
        type: DataTypes.DATEONLY,
      },
    },
    {
      tableName: 'resources',
      underscored: true,
      timestamps: false,
    }
  );
  return Resource;
};
