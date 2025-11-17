import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InfluxDB, Point, WriteApi } from '@influxdata/influxdb-client';

@Injectable()
export class InfluxDbService implements OnModuleDestroy {
  private writeApi: WriteApi | null = null;
  private influxUrl: string;
  private influxToken: string;
  private influxOrg: string;
  private influxBucket: string;

  constructor(private configService: ConfigService) {
    this.influxUrl = this.configService.get<string>('NEXT_PUBLIC_INFLUX_URL', '');
    this.influxToken = this.configService.get<string>('NEXT_PUBLIC_INFLUX_TOKEN', '');
    this.influxOrg = this.configService.get<string>('NEXT_PUBLIC_INFLUX_ORG', '');
    this.influxBucket = this.configService.get<string>('NEXT_PUBLIC_INFLUX_BUCKET', '');

    if (this.influxUrl && this.influxToken && this.influxOrg && this.influxBucket) {
      try {
        const influxDB = new InfluxDB({ url: this.influxUrl, token: this.influxToken });
        this.writeApi = influxDB.getWriteApi(this.influxOrg, this.influxBucket);
        this.writeApi.useDefaultTags({ app: 'monitor-water' });
        console.log('✅ InfluxDB connection configured');
      } catch (err) {
        console.error('⚠️ InfluxDB connection error:', err.message);
      }
    } else {
      console.log('⚠️ InfluxDB not configured - data will not be persisted');
    }
  }

  async onModuleDestroy() {
    if (this.writeApi) {
      try {
        await this.writeApi.flush();
        await this.writeApi.close();
        console.log('✅ InfluxDB connection closed');
      } catch (err) {
        console.error('❌ Error closing InfluxDB:', err);
      }
    }
  }

  writeWaterLevel(value: number): void {
    if (this.writeApi) {
      try {
        const point = new Point('water_level')
          .floatField('value', value)
          .timestamp(new Date());
        this.writeApi.writePoint(point);
        console.log(`💾 Saved to InfluxDB: water_level = ${value}`);
      } catch (err) {
        console.error('⚠️ InfluxDB write error:', err.message);
      }
    }
  }

  writeTemperature(value: number): void {
    if (this.writeApi) {
      try {
        const point = new Point('temperature')
          .floatField('value', value)
          .timestamp(new Date());
        this.writeApi.writePoint(point);
        console.log(`💾 Saved to InfluxDB: temperature = ${value}°C`);
      } catch (err) {
        console.error('⚠️ InfluxDB write error:', err.message);
      }
    }
  }

  writeDeviceStatus(device: string, status: number): void {
    if (this.writeApi) {
      try {
        const point = new Point('device_status')
          .tag('device', device)
          .intField('status', status)
          .stringField('state', status === 1 ? 'online' : 'offline')
          .timestamp(new Date());
        this.writeApi.writePoint(point);
        console.log(`💾 Saved to InfluxDB: ${device}_status = ${status === 1 ? 'online' : 'offline'}`);
      } catch (err) {
        console.error('⚠️ InfluxDB write error:', err.message);
      }
    }
  }

  writePowerStatus(state: string): void {
    if (this.writeApi) {
      try {
        const point = new Point('power_status')
          .stringField('state', state)
          .intField('value', state === 'ON' ? 1 : 0)
          .timestamp(new Date());
        this.writeApi.writePoint(point);
        console.log(`💾 Saved to InfluxDB: power_status = ${state}`);
      } catch (err) {
        console.error('⚠️ InfluxDB write error:', err.message);
      }
    }
  }

  async queryInfluxDB(fluxQuery: string): Promise<any[]> {
    if (!this.influxUrl || !this.influxToken || !this.influxOrg || !this.influxBucket) {
      throw new Error('InfluxDB not configured');
    }

    const influxDB = new InfluxDB({ url: this.influxUrl, token: this.influxToken });
    const queryApi = influxDB.getQueryApi(this.influxOrg);

    return new Promise((resolve, reject) => {
      const data: any[] = [];
      
      queryApi.queryRows(fluxQuery, {
        next(row: string[], tableMeta: any) {
          const o = tableMeta.toObject(row);
          data.push(o);
        },
        error(error: Error) {
          console.error('Query error:', error);
          reject(error);
        },
        complete() {
          resolve(data);
        },
      });
    });
  }

  getConfig() {
    return {
      url: this.influxUrl,
      org: this.influxOrg,
      bucket: this.influxBucket,
    };
  }
}
