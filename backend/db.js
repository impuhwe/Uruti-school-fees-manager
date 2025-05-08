const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'school_fees_db',
  password: 'Kivumbi',
  port: 5432,
});

module.exports = pool;
