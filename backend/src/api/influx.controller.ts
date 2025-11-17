import { Controller, Get, Sse } from '@nestjs/common';
import { InfluxDbService } from '../influxdb/influxdb.service';
import { Observable, interval } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Controller('api/influx')
export class InfluxController {
  constructor(private readonly influxDbService: InfluxDbService) {}

  @Get('water')
  async getWaterData() {
    const config = this.influxDbService.getConfig();
    const fluxQuery = `
      from(bucket: "${config.bucket}")
        |> range(start: -1h)
        |> filter(fn: (r) => r._measurement == "water_level")
        |> filter(fn: (r) => r._field == "value")
        |> sort(columns: ["_time"], desc: false)
    `;

    try {
      const results = await this.influxDbService.queryInfluxDB(fluxQuery);
      const data = results.map(r => ({
        time: r._time,
        value: r._value,
      }));

      return {
        success: true,
        measurement: 'water_level',
        timeRange: 'Last 1 hour',
        count: data.length,
        data,
      };
    } catch (error) {
      return { error: error.message };
    }
  }

  @Get('temperature')
  async getTemperatureData() {
    const config = this.influxDbService.getConfig();
    const fluxQuery = `
      from(bucket: "${config.bucket}")
        |> range(start: -1h)
        |> filter(fn: (r) => r._measurement == "temperature")
        |> filter(fn: (r) => r._field == "value")
        |> sort(columns: ["_time"], desc: false)
    `;

    try {
      const results = await this.influxDbService.queryInfluxDB(fluxQuery);
      const data = results.map(r => ({
        time: r._time,
        value: r._value,
      }));

      return {
        success: true,
        measurement: 'temperature',
        timeRange: 'Last 1 hour',
        count: data.length,
        data,
      };
    } catch (error) {
      return { error: error.message };
    }
  }

  @Get('device-status')
  async getDeviceStatus() {
    const config = this.influxDbService.getConfig();
    const fluxQuery = `
      from(bucket: "${config.bucket}")
        |> range(start: -1h)
        |> filter(fn: (r) => r._measurement == "device_status")
        |> filter(fn: (r) => r._field == "status" or r._field == "state")
        |> sort(columns: ["_time"], desc: false)
    `;

    try {
      const results = await this.influxDbService.queryInfluxDB(fluxQuery);
      const data = results.map(r => ({
        time: r._time,
        device: r.device,
        field: r._field,
        value: r._value,
      }));

      return {
        success: true,
        measurement: 'device_status',
        timeRange: 'Last 1 hour',
        count: data.length,
        data,
      };
    } catch (error) {
      return { error: error.message };
    }
  }

  @Get('power-status')
  async getPowerStatus() {
    const config = this.influxDbService.getConfig();
    const fluxQuery = `
      from(bucket: "${config.bucket}")
        |> range(start: -1h)
        |> filter(fn: (r) => r._measurement == "power_status")
        |> sort(columns: ["_time"], desc: false)
    `;

    try {
      const results = await this.influxDbService.queryInfluxDB(fluxQuery);
      const data = results.map(r => ({
        time: r._time,
        field: r._field,
        value: r._value,
      }));

      return {
        success: true,
        measurement: 'power_status',
        timeRange: 'Last 1 hour',
        count: data.length,
        data,
      };
    } catch (error) {
      return { error: error.message };
    }
  }

  @Get('all')
  async getAllData() {
    const config = this.influxDbService.getConfig();
    const fluxQuery = `
      from(bucket: "${config.bucket}")
        |> range(start: -1h)
        |> filter(fn: (r) => r._measurement == "water_level" or 
                            r._measurement == "temperature" or 
                            r._measurement == "device_status" or 
                            r._measurement == "power_status")
        |> sort(columns: ["_time"], desc: false)
    `;

    try {
      const results = await this.influxDbService.queryInfluxDB(fluxQuery);
      const data = results.map(r => ({
        time: r._time,
        measurement: r._measurement,
        field: r._field,
        value: r._value,
        device: r.device || null,
      }));

      return {
        success: true,
        bucket: config.bucket,
        timeRange: 'Last 1 hour',
        count: data.length,
        data,
      };
    } catch (error) {
      return { error: error.message };
    }
  }

  // ✅ Real-time stream endpoints
  @Sse('water/stream')
  streamWaterData(): Observable<any> {
    return interval(2000).pipe(
      switchMap(async () => {
        const config = this.influxDbService.getConfig();
        const fluxQuery = `
          from(bucket: "${config.bucket}")
            |> range(start: -5m)
            |> filter(fn: (r) => r._measurement == "water_level")
            |> filter(fn: (r) => r._field == "value")
            |> sort(columns: ["_time"], desc: false)
        `;
        try {
          const results = await this.influxDbService.queryInfluxDB(fluxQuery);
          const data = results.map(r => ({
            time: r._time,
            value: r._value,
          }));
          return {
            data: {
              success: true,
              measurement: 'water_level',
              count: data.length,
              data,
            },
          };
        } catch (error) {
          return { data: { error: error.message } };
        }
      }),
    );
  }

  @Sse('temperature/stream')
  streamTemperatureData(): Observable<any> {
    return interval(2000).pipe(
      switchMap(async () => {
        const config = this.influxDbService.getConfig();
        const fluxQuery = `
          from(bucket: "${config.bucket}")
            |> range(start: -5m)
            |> filter(fn: (r) => r._measurement == "temperature")
            |> filter(fn: (r) => r._field == "value")
            |> sort(columns: ["_time"], desc: false)
        `;
        try {
          const results = await this.influxDbService.queryInfluxDB(fluxQuery);
          const data = results.map(r => ({
            time: r._time,
            value: r._value,
          }));
          return {
            data: {
              success: true,
              measurement: 'temperature',
              count: data.length,
              data,
            },
          };
        } catch (error) {
          return { data: { error: error.message } };
        }
      }),
    );
  }

  @Sse('all/stream')
  streamAllData(): Observable<any> {
    return interval(3000).pipe(
      switchMap(async () => {
        const config = this.influxDbService.getConfig();
        const fluxQuery = `
          from(bucket: "${config.bucket}")
            |> range(start: -5m)
            |> filter(fn: (r) => r._measurement == "water_level" or 
                                r._measurement == "temperature" or 
                                r._measurement == "device_status" or 
                                r._measurement == "power_status")
            |> sort(columns: ["_time"], desc: false)
        `;
        try {
          const results = await this.influxDbService.queryInfluxDB(fluxQuery);
          const data = results.map(r => ({
            time: r._time,
            measurement: r._measurement,
            field: r._field,
            value: r._value,
            device: r.device || null,
          }));
          return {
            data: {
              success: true,
              bucket: config.bucket,
              count: data.length,
              data,
            },
          };
        } catch (error) {
          return { data: { error: error.message } };
        }
      }),
    );
  }
}
