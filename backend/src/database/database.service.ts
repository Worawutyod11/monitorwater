import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { WaterLevel } from './models/water-level.model';
import { Temperature } from './models/temperature.model';
import { DeviceStatus } from './models/device-status.model';
import { PowerStatus } from './models/power-status.model';
import { DailyAverage } from './models/daily-average.model';

@Injectable()
export class DatabaseService {
  constructor(
    @InjectModel(WaterLevel)
    private waterLevelModel: typeof WaterLevel,
    @InjectModel(Temperature)
    private temperatureModel: typeof Temperature,
    @InjectModel(DeviceStatus)
    private deviceStatusModel: typeof DeviceStatus,
    @InjectModel(PowerStatus)
    private powerStatusModel: typeof PowerStatus,
    @InjectModel(DailyAverage)
    private dailyAverageModel: typeof DailyAverage,
  ) {}

  // 💧 Save water level
  async saveWaterLevel(level: number): Promise<WaterLevel> {
    try {
      const record = await this.waterLevelModel.create({ level });
      console.log(`💾 Saved to DB: water_level = ${level}`);
      return record;
    } catch (err) {
      console.error('❌ Error saving water level:', err.message);
      throw err;
    }
  }

  // 🌡️ Save temperature
  async saveTemperature(value: number): Promise<Temperature> {
    try {
      const record = await this.temperatureModel.create({ value });
      console.log(`💾 Saved to DB: temperature = ${value}°C`);
      return record;
    } catch (err) {
      console.error('❌ Error saving temperature:', err.message);
      throw err;
    }
  }

  // 🔌 Save device status
  async saveDeviceStatus(
    device: string,
    status: number,
    state: string,
  ): Promise<DeviceStatus> {
    try {
      const record = await this.deviceStatusModel.create({
        device,
        status,
        state,
      });
      console.log(`💾 Saved to DB: ${device}_status = ${state}`);
      return record;
    } catch (err) {
      console.error('❌ Error saving device status:', err.message);
      throw err;
    }
  }

  // ⚡ Save power status
  async savePowerStatus(state: string, value: number): Promise<PowerStatus> {
    try {
      const record = await this.powerStatusModel.create({ state, value });
      console.log(`💾 Saved to DB: power_status = ${state}`);
      return record;
    } catch (err) {
      console.error('❌ Error saving power status:', err.message);
      throw err;
    }
  }

  // 📊 Query latest water levels (limit 50)
  async getLatestWaterLevels(limit: number = 50): Promise<WaterLevel[]> {
    return this.waterLevelModel.findAll({
      order: [['timestamp', 'DESC']],
      limit,
    });
  }

  // 📊 Query latest temperatures
  async getLatestTemperatures(limit: number = 50): Promise<Temperature[]> {
    return this.temperatureModel.findAll({
      order: [['timestamp', 'DESC']],
      limit,
    });
  }

  // 📊 Query device status by device name
  async getDeviceStatusByDevice(
    device: string,
    limit: number = 50,
  ): Promise<DeviceStatus[]> {
    return this.deviceStatusModel.findAll({
      where: { device },
      order: [['timestamp', 'DESC']],
      limit,
    });
  }

  // 📊 Query latest power status
  async getLatestPowerStatus(limit: number = 50): Promise<PowerStatus[]> {
    return this.powerStatusModel.findAll({
      order: [['timestamp', 'DESC']],
      limit,
    });
  }

  // 📊 คำนวณค่าเฉลี่ยรายวัน
  async calculateDailyAverages(date: string): Promise<DailyAverage> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    try {
      // 💧 คำนวณค่าเฉลี่ยระดับน้ำ
      const waterData = await this.waterLevelModel.findAll({
        where: {
          timestamp: {
            [Op.between]: [startOfDay, endOfDay],
          },
        },
      });

      const waterStats = {
        avg: waterData.length > 0
          ? waterData.reduce((sum, w) => sum + w.level, 0) / waterData.length
          : null,
        min: waterData.length > 0
          ? Math.min(...waterData.map(w => w.level))
          : null,
        max: waterData.length > 0
          ? Math.max(...waterData.map(w => w.level))
          : null,
        count: waterData.length,
      };

      // 🌡️ คำนวณค่าเฉลี่ยอุณหภูมิ
      const tempData = await this.temperatureModel.findAll({
        where: {
          timestamp: {
            [Op.between]: [startOfDay, endOfDay],
          },
        },
      });

      const tempStats = {
        avg: tempData.length > 0
          ? tempData.reduce((sum, t) => sum + t.value, 0) / tempData.length
          : null,
        min: tempData.length > 0
          ? Math.min(...tempData.map(t => t.value))
          : null,
        max: tempData.length > 0
          ? Math.max(...tempData.map(t => t.value))
          : null,
        count: tempData.length,
      };

      // 🔌 นับจำนวนครั้งที่อุปกรณ์ออนไลน์
      const gatewayOnline = await this.deviceStatusModel.count({
        where: {
          device: 'gateway',
          status: 1,
          timestamp: {
            [Op.between]: [startOfDay, endOfDay],
          },
        },
      });

      const nodeOnline = await this.deviceStatusModel.count({
        where: {
          device: 'node',
          status: 1,
          timestamp: {
            [Op.between]: [startOfDay, endOfDay],
          },
        },
      });

      const sonoffOnline = await this.deviceStatusModel.count({
        where: {
          device: 'sonoff',
          status: 1,
          timestamp: {
            [Op.between]: [startOfDay, endOfDay],
          },
        },
      });

      // ⚡ นับจำนวนครั้งที่ปั๊มเปิด/ปิด
      const powerOnCount = await this.powerStatusModel.count({
        where: {
          state: 'ON',
          timestamp: {
            [Op.between]: [startOfDay, endOfDay],
          },
        },
      });

      const powerOffCount = await this.powerStatusModel.count({
        where: {
          state: 'OFF',
          timestamp: {
            [Op.between]: [startOfDay, endOfDay],
          },
        },
      });

      // 💾 บันทึกหรืออัพเดทค่าเฉลี่ยรายวัน
      const [record] = await this.dailyAverageModel.upsert({
        date,
        avg_water_level: waterStats.avg,
        min_water_level: waterStats.min,
        max_water_level: waterStats.max,
        water_count: waterStats.count,
        avg_temperature: tempStats.avg,
        min_temperature: tempStats.min,
        max_temperature: tempStats.max,
        temperature_count: tempStats.count,
        gateway_online_count: gatewayOnline,
        node_online_count: nodeOnline,
        sonoff_online_count: sonoffOnline,
        power_on_count: powerOnCount,
        power_off_count: powerOffCount,
      });

      console.log(`📊 Calculated daily averages for ${date}`);
      return record;
    } catch (err) {
      console.error('❌ Error calculating daily averages:', err.message);
      throw err;
    }
  }

  // 📊 ดึงค่าเฉลี่ยรายวัน
  async getDailyAverages(limit: number = 30): Promise<DailyAverage[]> {
    return this.dailyAverageModel.findAll({
      order: [['date', 'DESC']],
      limit,
    });
  }

  // 📊 ดึงค่าเฉลี่ยรายวันตามวันที่
  async getDailyAverageByDate(date: string): Promise<DailyAverage | null> {
    return this.dailyAverageModel.findOne({
      where: { date },
    });
  }
}
