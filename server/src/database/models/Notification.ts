import {
  DataTypes,
  Model,
  Optional,
} from 'sequelize';
import sequelize from '../sequelize';

export interface NotificationAttributes {
  id: number;
  recipientUserId: number;
  actorUserId?: number | null;
  actorName?: string | null;
  type: string;
  title: string;
  message: string;
  entityType?: string | null;
  entityId?: string | null;
  link?: string | null;
  metadata?: Record<string, unknown> | null;
  readAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface NotificationCreationAttributes extends Optional<
  NotificationAttributes,
  'id' | 'actorUserId' | 'actorName' | 'entityType' | 'entityId' | 'link' | 'metadata' | 'readAt'
> {}

export class Notification extends Model<NotificationAttributes, NotificationCreationAttributes>
  implements NotificationAttributes {
  public id!: number;
  public recipientUserId!: number;
  public actorUserId!: number | null;
  public actorName!: string | null;
  public type!: string;
  public title!: string;
  public message!: string;
  public entityType!: string | null;
  public entityId!: string | null;
  public link!: string | null;
  public metadata!: Record<string, unknown> | null;
  public readAt!: Date | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Notification.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    recipientUserId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },
    actorUserId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
    },
    actorName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    entityType: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    entityId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    link: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    readAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'Notifications',
    modelName: 'Notification',
  }
);

export default Notification;
