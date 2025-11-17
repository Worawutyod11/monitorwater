'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('power_status', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      state: {
        type: Sequelize.STRING(10),
        allowNull: false,
        comment: 'Power state: ON or OFF'
      },
      value: {
        type: Sequelize.INTEGER,
        allowNull: false,
        comment: 'Power value: 0=OFF, 1=ON'
      },
      timestamp: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    await queryInterface.addIndex('power_status', ['timestamp']);
    await queryInterface.addIndex('power_status', ['state']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('power_status');
  }
};
