'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('water_levels', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      level: {
        type: Sequelize.FLOAT,
        allowNull: false,
        comment: 'Water level percentage (0-100)'
      },
      timestamp: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // เพิ่ม index สำหรับ timestamp
    await queryInterface.addIndex('water_levels', ['timestamp']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('water_levels');
  }
};
