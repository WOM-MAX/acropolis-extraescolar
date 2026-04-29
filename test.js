const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
pool.query('SELECT * FROM convocatorias WHERE id = 1').then(res => {
  console.log(res.rows);
  process.exit();
});
