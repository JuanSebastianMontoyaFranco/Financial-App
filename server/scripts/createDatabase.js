require('dotenv').config();
const mysql = require('mysql2/promise');

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;

const ensureDatabase = async () => {
  if (!DB_NAME) {
    throw new Error('Missing DB_NAME environment variable');
  }

  const connection = await mysql.createConnection({
    host: DB_HOST || 'localhost',
    port: Number(DB_PORT) || 3306,
    user: DB_USER || 'root',
    password: DB_PASSWORD || '',
  });

  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
  );
  await connection.end();
};

ensureDatabase()
  .then(() => {
    console.log(`Database "${DB_NAME}" is ready`);
    process.exit(0);
  })
  .catch((error) => {
    console.error('Failed to ensure database exists', error);
    process.exit(1);
  });
