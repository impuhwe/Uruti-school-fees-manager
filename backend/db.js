const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'School_fees_manager',
  password: 'Kivumbi',
  port: 5432,
});

module.exports = pool;
