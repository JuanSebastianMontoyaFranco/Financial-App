import User from './User';
import ActivityLog from './ActivityLog';
import Notification from './Notification';

const models = { User, ActivityLog, Notification };

export type Models = typeof models;

export default models;
