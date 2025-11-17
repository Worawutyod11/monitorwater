'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // เพิ่มข้อมูลตัวอย่างระดับน้ำ
    const waterData = [];
    const now = new Date();
    
    for (let i = 0; i < 10; i++) {
      waterData.push({
        level: Math.random() * 100,
        timestamp: new Date(now.getTime() - i * 60000) // ทุก 1 นาที
      });
    }

    await queryInterface.bulkInsert('water_levels', waterData, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('water_levels', null, {});
  }
};
