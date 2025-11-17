import { Module } from '@nestjs/common';
import { MqttService } from './mqtt.service';
import { InfluxDbModule } from '../influxdb/influxdb.module';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [InfluxDbModule, DatabaseModule],
  providers: [MqttService],
  exports: [MqttService],
})
export class MqttModule {}
