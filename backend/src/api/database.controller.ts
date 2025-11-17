import { Controller, Get, Post, Query } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CronService } from '../cron/cron.service';

@Controller('api/db')
export class DatabaseController {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly cronService: CronService,
  ) {}

  @Get('water')
  async getWaterLevels(@Query('limit') limit?: number) {
    console.log(`📤 GET /api/db/water called (limit: ${limit || 50})`);
    const data = await this.databaseService.getLatestWaterLevels(
      limit ? parseInt(limit.toString()) : 50,
    );
    return data;
  }

  @Get('temperature')
  async getTemperatures(@Query('limit') limit?: number) {
    console.log(`📤 GET /api/db/temperature called (limit: ${limit || 50})`);
    const data = await this.databaseService.getLatestTemperatures(
      limit ? parseInt(limit.toString()) : 50,
    );
    return data;
  }

  @Get('device-status')
  async getDeviceStatus(
    @Query('device') device?: string,
    @Query('limit') limit?: number,
  ) {
    console.log(
      `📤 GET /api/db/device-status called (device: ${device || 'all'}, limit: ${limit || 50})`,
    );
    
    if (device) {
      return await this.databaseService.getDeviceStatusByDevice(
        device,
        limit ? parseInt(limit.toString()) : 50,
      );
    }
    
    // ถ้าไม่ระบุ device ให้ดึงทั้งหมด
    const [gateway, node, sonoff] = await Promise.all([
      this.databaseService.getDeviceStatusByDevice('gateway', 10),
      this.databaseService.getDeviceStatusByDevice('node', 10),
      this.databaseService.getDeviceStatusByDevice('sonoff', 10),
    ]);
    
    return { gateway, node, sonoff };
  }

  @Get('power-status')
  async getPowerStatus(@Query('limit') limit?: number) {
    console.log(`📤 GET /api/db/power-status called (limit: ${limit || 50})`);
    const data = await this.databaseService.getLatestPowerStatus(
      limit ? parseInt(limit.toString()) : 50,
    );
    return data;
  }

  @Get('daily-averages')
  async getDailyAverages(@Query('limit') limit?: number) {
    console.log(`📤 GET /api/db/daily-averages called (limit: ${limit || 30})`);
    const data = await this.databaseService.getDailyAverages(
      limit ? parseInt(limit.toString()) : 30,
    );
    return data;
  }

  @Get('daily-average')
  async getDailyAverageByDate(@Query('date') date: string) {
    console.log(`📤 GET /api/db/daily-average called (date: ${date})`);
    if (!date) {
      return { error: 'Please provide date parameter (YYYY-MM-DD)' };
    }
    const data = await this.databaseService.getDailyAverageByDate(date);
    return data;
  }

  @Post('calculate-daily-averages')
  async calculateDailyAverages(@Query('date') date?: string) {
    console.log(`📤 POST /api/db/calculate-daily-averages called (date: ${date || 'today'})`);
    try {
      const result = await this.cronService.calculateManually(date);
      return { 
        status: 'success', 
        message: 'Daily averages calculated successfully',
        data: result 
      };
    } catch (err) {
      return { 
        status: 'error', 
        message: err.message 
      };
    }
  }
}
