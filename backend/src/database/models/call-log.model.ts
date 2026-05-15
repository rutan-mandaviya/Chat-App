import {
  Column,
  Model,
  Table,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { User } from './user.model';
import { Extension } from './extension.model';

@Table({ tableName: 'call_logs', timestamps: true })
export class CallLog extends Model {
  @Column({ type: DataType.STRING })
  declare callId: string;

  @Column({ type: DataType.STRING })
  declare direction: string;

  @Column({ type: DataType.STRING })
  declare fromNumber: string;

  @Column({ type: DataType.STRING })
  declare toNumber: string;

  @Column({ type: DataType.INTEGER })
  declare durationSeconds: number;

  @Column({ type: DataType.DECIMAL(10, 4) })
  declare cost: number;

  @Column({ type: DataType.STRING })
  declare recordingUrl: string;

  @Column({
    type: DataType.ENUM('answered', 'busy', 'no-answer', 'failed'),
    defaultValue: 'failed',
  })
  declare status: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.UUID })
  declare userId: string;

  @BelongsTo(() => User)
  declare user: User;
}
