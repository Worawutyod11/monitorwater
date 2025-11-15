import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as mqtt from 'mqtt';
import { InfluxDbService } from '../influxdb/influxdb.service';
import { DatabaseService } from '../database/database.service';

export interface LatestData {
  gateway: string;
  node: string;
  sonoff: string;
  power: string;
  water: Array<{ time: number; value: number }>;
  temp: number | null;
}

@Injectable()
export class MqttService implements OnModuleInit, OnModuleDestroy {
  private mqttClient: mqtt.MqttClient;
  private latestData: LatestData = {
    gateway: 'offline',
    node: 'offline',
    sonoff: 'offline',
    power: 'OFF',
    water: [],
    temp: null,
  };

  private rawStatus = {
    gateway: 0,
    node: 0,
    sonoff: 0,
    power: 0,
  };

  private offlineTimeouts = {
    gateway: null as NodeJS.Timeout | null,
    node: null as NodeJS.Timeout | null,
    sonoff: null as NodeJS.Timeout | null,
    power: null as NodeJS.Timeout | null,
  };

  constructor(
    private configService: ConfigService,
    private influxDbService: InfluxDbService,
    private databaseService: DatabaseService,
  ) {}

  async onModuleInit() {
    const mqttBroker = this.configService.get<string>('MQTT_BROKER', 'mqtt://147.50.227.85');
    
    this.mqttClient = mqtt.connect(mqttBroker);

    this.mqttClient.on('connect', () => {
      console.log('✅ Connected to MQTT');
      this.mqttClient.subscribe([
        'monitor/water',
        'monitor/gateway',
        'monitor/node',
        'monitor/sonoff',
        'monitor/power',
        'monitor/temp',
        'monitor/#',
      ]);
    });

    this.mqttClient.on('message', (topic: string, message: Buffer) => {
      this.handleMessage(topic, message.toString());
    });
  }

  async onModuleDestroy() {
    if (this.mqttClient) {
      this.mqttClient.end();
    }
  }

  private handleMessage(topic: string, value: string) {
    // 📥 Log ข้อมูลที่ส่งเข้ามา
    console.log(`📥 [${topic}] → ${value}`);

    // ✅ Water data
    if (topic === 'monitor/water') {
      const floatVal = parseFloat(value);
      if (!isNaN(floatVal)) {
        this.latestData.water.push({ time: Date.now(), value: floatVal });
        if (this.latestData.water.length > 50) this.latestData.water.shift();
        
        console.log(`💧 Water Level: ${floatVal}%`);
        
        // Write to InfluxDB
        this.influxDbService.writeWaterLevel(floatVal);
        
        // Write to Database
        this.databaseService.saveWaterLevel(floatVal);
      }
    }

    // ✅ Temp data
    if (topic === 'monitor/temp') {
      const floatVal = parseFloat(value);
      if (!isNaN(floatVal)) {
        this.latestData.temp = floatVal;
        
        console.log(`🌡️  Temperature: ${floatVal}°C`);
        
        // Write to InfluxDB
        this.influxDbService.writeTemperature(floatVal);
        
        // Write to Database
        this.databaseService.saveTemperature(floatVal);
      }
    }

    // ✅ Device status check (0/1)
    if (['monitor/gateway', 'monitor/node', 'monitor/sonoff'].includes(topic)) {
      const dev = topic.split('/')[1] as 'gateway' | 'node' | 'sonoff';
      const numVal = parseInt(value);

      if (numVal === 0 || numVal === 1) {
        this.rawStatus[dev] = numVal;

        // ✅ Set online status immediately if value is 1
        if (numVal === 1) {
          this.latestData[dev] = 'online';
          console.log(`🟢 ${dev.toUpperCase()}: ONLINE`);

          // ❌ เคลียร์ timeout เดิมก่อน
          if (this.offlineTimeouts[dev]) clearTimeout(this.offlineTimeouts[dev]);

          // 🕒 ตั้ง timeout ใหม่ 60 วินาที
          this.offlineTimeouts[dev] = setTimeout(() => {
            this.latestData[dev] = 'offline';
            console.log(`🔴 ${dev.toUpperCase()}: OFFLINE (timeout)`);
          }, 60000);
        }

        // ✅ ถ้าได้ค่า 0 ให้ offline ทันที
        if (numVal === 0) {
          this.latestData[dev] = 'offline';
          console.log(`🔴 ${dev.toUpperCase()}: OFFLINE`);

          // ❌ ยกเลิก timeout ที่รอ offline
          if (this.offlineTimeouts[dev]) clearTimeout(this.offlineTimeouts[dev]);
        }

        // Write device status to InfluxDB
        this.influxDbService.writeDeviceStatus(dev, numVal);
        
        // Write device status to Database
        this.databaseService.saveDeviceStatus(dev, numVal, numVal === 1 ? 'online' : 'offline');
      }
    }

    if (topic === 'monitor/power') {
      const val = value.toUpperCase();
      if (val === 'ON' || val === 'OFF') {
        this.latestData.power = val;
        console.log(`⚡ Power: ${val}`);

        // เช่นเดียวกับอุปกรณ์อื่น ตั้ง offline timeout ถ้าหยุดส่ง
        if (this.offlineTimeouts.power) clearTimeout(this.offlineTimeouts.power);
        this.offlineTimeouts.power = setTimeout(() => {
          this.latestData.power = 'OFF';
          console.log(`⚡ Power: OFF (timeout)`);
        }, 30000);

        // Write power status to InfluxDB
        this.influxDbService.writePowerStatus(val);
        
        // Write power status to Database
        this.databaseService.savePowerStatus(val, val === 'ON' ? 1 : 0);
      }
    }
  }

  getLatestData(): LatestData {
    return this.latestData;
  }

  publishPowerCommand(state: string): void {
    this.mqttClient.publish('artron/building/9EC00E/cmnd/POWER', state);
    console.log(`📤 Sent to artron/building/9EC00E/cmnd/POWER → ${state}`);
  }
}
