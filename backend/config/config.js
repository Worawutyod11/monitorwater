require('dotenv').config();

module.exports = {
  development: {
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'PGArtr0n!',
    database: process.env.DB_NAME || 'monitorwater',
    host: process.env.DB_HOST || '10.20.40.51',
    port: parseInt(process.env.DB_PORT) || 5433,
    dialect: 'postgres',
    logging: console.log,
  },
  test: {
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'PGArtr0n!',
    database: process.env.DB_NAME + '_test' || 'monitorwater_test',
    host: process.env.DB_HOST || '10.20.40.51',
    port: parseInt(process.env.DB_PORT) || 5433,
    dialect: 'postgres',
    logging: false,
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT),
    dialect: 'postgres',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
};
