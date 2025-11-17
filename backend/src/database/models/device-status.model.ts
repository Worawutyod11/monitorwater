import { Table, Column, Model, DataType, CreatedAt } from 'sequelize-typescript';

@Table({
  tableName: 'device_status',
  timestamps: true,
  updatedAt: false,
})
export class DeviceStatus extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
    comment: 'Device name: gateway, node, sonoff',
  })
  device: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Status: 0=offline, 1=online',
  })
  status: number;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
    comment: 'Status text: online, offline',
  })
  state: string;

  @CreatedAt
  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  timestamp: Date;
}
