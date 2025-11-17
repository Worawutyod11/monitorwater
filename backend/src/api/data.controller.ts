import { Controller, Get, Post, Body } from '@nestjs/common';
import { MqttService } from '../mqtt/mqtt.service';

@Controller('api')
export class DataController {
  constructor(private readonly mqttService: MqttService) {}

  @Get('data')
  getData() {
    console.log('📤 GET /api/data called');
    return this.mqttService.getLatestData();
  }

  @Post('toggle')
  togglePower(@Body('state') state: string) {
    console.log(`📤 POST /api/toggle called with state: ${state}`);
    if (state === 'ON' || state === 'OFF') {
      this.mqttService.publishPowerCommand(state);
      return { status: 'ok', sent: state };
    } else {
      return { status: 'error', message: 'Invalid state' };
    }
  }
}
