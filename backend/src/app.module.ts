import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MqttModule } from './mqtt/mqtt.module';
import { InfluxDbModule } from './influxdb/influxdb.module';
import { DatabaseModule } from './database/database.module';
import { CronModule } from './cron/cron.module';
import { ApiModule } from './api/api.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DatabaseModule,
    CronModule,
    MqttModule,
    InfluxDbModule,
    ApiModule,
  ],
})
export class AppModule {}
