import { Module } from '@nestjs/common';
import { InfluxDbService } from './influxdb.service';

@Module({
  providers: [InfluxDbService],
  exports: [InfluxDbService],
})
export class InfluxDbModule {}
