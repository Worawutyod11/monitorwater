'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('device_status', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      device: {
        type: Sequelize.STRING(50),
        allowNull: false,
        comment: 'Device name: gateway, node, sonoff'
      },
      status: {
        type: Sequelize.INTEGER,
        allowNull: false,
        comment: 'Status: 0=offline, 1=online'
      },
      state: {
        type: Sequelize.STRING(20),
        allowNull: false,
        comment: 'Status text: online, offline'
      },
      timestamp: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    await queryInterface.addIndex('device_status', ['device']);
    await queryInterface.addIndex('device_status', ['timestamp']);
    await queryInterface.addIndex('device_status', ['device', 'timestamp']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('device_status');
  }
};
