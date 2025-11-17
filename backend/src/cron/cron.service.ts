import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class CronService {
  constructor(private readonly databaseService: DatabaseService) {}

  // 🕐 รันทุกวันเวลา 00:01 น. (คำนวณค่าเฉลี่ยของวันก่อนหน้า)
  @Cron('1 0 * * *', {
    name: 'calculate-daily-averages',
    timeZone: 'Asia/Bangkok',
  })
  async handleDailyAverages() {
    console.log('⏰ Cron Job: Calculating daily averages...');
    
    // คำนวณค่าเฉลี่ยของวานนี้
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const dateStr = yesterday.toISOString().split('T')[0]; // YYYY-MM-DD

    try {
      await this.databaseService.calculateDailyAverages(dateStr);
      console.log(`✅ Daily averages calculated for ${dateStr}`);
    } catch (err) {
      console.error(`❌ Error calculating daily averages for ${dateStr}:`, err.message);
    }
  }

  // 🕐 รันทุกชั่วโมง (สำหรับคำนวณค่าเฉลี่ยของวันปัจจุบัน)
  @Cron(CronExpression.EVERY_HOUR, {
    name: 'calculate-current-day-averages',
    timeZone: 'Asia/Bangkok',
  })
  async handleCurrentDayAverages() {
    console.log('⏰ Cron Job: Calculating current day averages...');
    
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0]; // YYYY-MM-DD

    try {
      await this.databaseService.calculateDailyAverages(dateStr);
      console.log(`✅ Current day averages updated for ${dateStr}`);
    } catch (err) {
      console.error(`❌ Error updating current day averages for ${dateStr}:`, err.message);
    }
  }

  // 📊 คำนวณค่าเฉลี่ยด้วยตนเอง (สำหรับทดสอบ)
  async calculateManually(date?: string) {
    const targetDate = date || new Date().toISOString().split('T')[0];
    console.log(`🔧 Manual calculation for ${targetDate}...`);
    
    try {
      const result = await this.databaseService.calculateDailyAverages(targetDate);
      console.log(`✅ Manual calculation completed for ${targetDate}`);
      return result;
    } catch (err) {
      console.error(`❌ Error in manual calculation for ${targetDate}:`, err.message);
      throw err;
    }
  }
}
