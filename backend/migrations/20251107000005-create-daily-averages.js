'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('daily_averages', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
        unique: true,
        comment: 'วันที่ (YYYY-MM-DD)'
      },
      avg_water_level: {
        type: Sequelize.FLOAT,
        allowNull: true,
        comment: 'ค่าเฉลี่ยระดับน้ำรายวัน'
      },
      min_water_level: {
        type: Sequelize.FLOAT,
        allowNull: true,
        comment: 'ระดับน้ำต่ำสุด'
      },
      max_water_level: {
        type: Sequelize.FLOAT,
        allowNull: true,
        comment: 'ระดับน้ำสูงสุด'
      },
      water_count: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'จำนวนข้อมูลระดับน้ำที่บันทึก'
      },
      avg_temperature: {
        type: Sequelize.FLOAT,
        allowNull: true,
        comment: 'ค่าเฉลี่ยอุณหภูมิรายวัน'
      },
      min_temperature: {
        type: Sequelize.FLOAT,
        allowNull: true,
        comment: 'อุณหภูมิต่ำสุด'
      },
      max_temperature: {
        type: Sequelize.FLOAT,
        allowNull: true,
        comment: 'อุณหภูมิสูงสุด'
      },
      temperature_count: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'จำนวนข้อมูลอุณหภูมิที่บันทึก'
      },
      gateway_online_count: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'จำนวนครั้งที่ Gateway ออนไลน์'
      },
      node_online_count: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'จำนวนครั้งที่ Node ออนไลน์'
      },
      sonoff_online_count: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'จำนวนครั้งที่ Sonoff ออนไลน์'
      },
      power_on_count: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'จำนวนครั้งที่ปั๊มเปิด (ON)'
      },
      power_off_count: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'จำนวนครั้งที่ปั๊มปิด (OFF)'
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    await queryInterface.addIndex('daily_averages', ['date'], { unique: true });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('daily_averages');
  }
};
