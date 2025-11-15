import { Table, Column, Model, DataType, CreatedAt, UpdatedAt } from 'sequelize-typescript';

@Table({
  tableName: 'daily_averages',
  timestamps: true,
})
export class DailyAverage extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.DATEONLY,
    allowNull: false,
    unique: true,
    comment: 'วันที่ (YYYY-MM-DD)',
  })
  date: string;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
    comment: 'ค่าเฉลี่ยระดับน้ำรายวัน',
  })
  avg_water_level: number;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
    comment: 'ระดับน้ำต่ำสุด',
  })
  min_water_level: number;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
    comment: 'ระดับน้ำสูงสุด',
  })
  max_water_level: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'จำนวนข้อมูลระดับน้ำที่บันทึก',
  })
  water_count: number;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
    comment: 'ค่าเฉลี่ยอุณหภูมิรายวัน',
  })
  avg_temperature: number;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
    comment: 'อุณหภูมิต่ำสุด',
  })
  min_temperature: number;

  @Column({
    type: DataType.FLOAT,
    allowNull: true,
    comment: 'อุณหภูมิสูงสุด',
  })
  max_temperature: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'จำนวนข้อมูลอุณหภูมิที่บันทึก',
  })
  temperature_count: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'จำนวนครั้งที่ Gateway ออนไลน์',
  })
  gateway_online_count: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'จำนวนครั้งที่ Node ออนไลน์',
  })
  node_online_count: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'จำนวนครั้งที่ Sonoff ออนไลน์',
  })
  sonoff_online_count: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'จำนวนครั้งที่ปั๊มเปิด (ON)',
  })
  power_on_count: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'จำนวนครั้งที่ปั๊มปิด (OFF)',
  })
  power_off_count: number;

  @CreatedAt
  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  createdAt: Date;

  @UpdatedAt
  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  updatedAt: Date;
}
