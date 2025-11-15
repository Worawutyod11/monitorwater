import { Table, Column, Model, DataType, CreatedAt } from 'sequelize-typescript';

@Table({
  tableName: 'power_status',
  timestamps: true,
  updatedAt: false,
})
export class PowerStatus extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING(10),
    allowNull: false,
    comment: 'Power state: ON or OFF',
  })
  state: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    comment: 'Power value: 0=OFF, 1=ON',
  })
  value: number;

  @CreatedAt
  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
  })
  timestamp: Date;
}
