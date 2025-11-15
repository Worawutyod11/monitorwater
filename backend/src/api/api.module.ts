import { Module } from '@nestjs/common';
import { DataController } from './data.controller';
import { InfluxController } from './influx.controller';
import { DatabaseController } from './database.controller';
import { MqttModule } from '../mqtt/mqtt.module';
import { InfluxDbModule } from '../influxdb/influxdb.module';
import { DatabaseModule } from '../database/database.module';
import { CronModule } from '../cron/cron.module';

@Module({
  imports: [MqttModule, InfluxDbModule, DatabaseModule, CronModule],
  controllers: [DataController, InfluxController, DatabaseController],
})
export class ApiModule {}
