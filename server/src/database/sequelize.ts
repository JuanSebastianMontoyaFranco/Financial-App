import { Sequelize } from 'sequelize';
import mysql from 'mysql2/promise';
import env from '../config/env';

const sequelize = new Sequelize(env.database.name, env.database.username, env.database.password, {
  host: env.database.host,
  port: env.database.port,
  dialect: 'mysql',
  logging: false,
});

const ensureDatabaseExists = async () => {
  const { host, port, username, password, name } = env.database;
  const connection = await mysql.createConnection({
    host,
    port,
    user: username,
    password,
  });
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
  );
  await connection.end();
};

export const connectDatabase = async () => {
  await ensureDatabaseExists();
  await sequelize.authenticate();
};

export default sequelize;
