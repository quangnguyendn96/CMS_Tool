// db.js
const { Pool } = require('pg');
require('dotenv').config();

function buildPool(prefix) {
  const schema = process.env[`${prefix}_SCHEMA`];
  const config = {
    user: process.env[`${prefix}_USER`],
    host: process.env[`${prefix}_HOST`],
    database: process.env[`${prefix}_DATABASE`],
    password: process.env[`${prefix}_PASSWORD`],
    port: process.env[`${prefix}_PORT`],
  };
  if (schema && String(schema).trim()) {
    config.options = `-c search_path=${schema}`;
  }
  return new Pool(config);
}

const pool = buildPool('DB');
const poolCqa2 = buildPool('DB2');

function getPool(dbName) {
  if (String(dbName || '').toLowerCase() === 'cqa2') return poolCqa2;
  return pool;
}

module.exports = {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),
  queryByDb: (dbName, text, params) => getPool(dbName).query(text, params),
  getClientByDb: (dbName) => getPool(dbName).connect(),
};