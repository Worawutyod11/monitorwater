import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { WaterLevel } from './models/water-level.model';
import { Temperature } from './models/temperature.model';
import { DeviceStatus } from './models/device-status.model';
import { PowerStatus } from './models/power-status.model';
import { DailyAverage } from './models/daily-average.model';
import { DatabaseService } from './database.service';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        dialect: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        models: [WaterLevel, Temperature, DeviceStatus, PowerStatus, DailyAverage],
        autoLoadModels: true,
        synchronize: process.env.NODE_ENV !== 'production', // Development: true, Production: false
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
      }),
      inject: [ConfigService],
    }),
    SequelizeModule.forFeature([
      WaterLevel,
      Temperature,
      DeviceStatus,
      PowerStatus,
      DailyAverage,
    ]),
  ],
  providers: [DatabaseService],
  exports: [SequelizeModule, DatabaseService],
})
export class DatabaseModule {}
