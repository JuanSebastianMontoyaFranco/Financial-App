import {
  DataTypes,
  Model,
  Optional,
} from 'sequelize';
import sequelize from '../sequelize';

export interface ActivityLogAttributes {
  id: number;
  actorUserId?: number | null;
  actorName?: string | null;
  action: string;
  title: string;
  description: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ActivityLogCreationAttributes extends Optional<ActivityLogAttributes, 'id' | 'actorUserId' | 'actorName' | 'entityId' | 'metadata'> {}

export class ActivityLog extends Model<ActivityLogAttributes, ActivityLogCreationAttributes>
  implements ActivityLogAttributes {
  public id!: number;
  public actorUserId!: number | null;
  public actorName!: string | null;
  public action!: string;
  public title!: string;
  public description!: string;
  public entityType!: string;
  public entityId!: string | null;
  public metadata!: Record<string, unknown> | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

ActivityLog.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    actorUserId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
    },
    actorName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    action: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    entityType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    entityId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'ActivityLogs',
    modelName: 'ActivityLog',
  }
);

export default ActivityLog;
