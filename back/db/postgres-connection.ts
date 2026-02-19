import { Pool } from 'pg';
import { config } from '../config';

let pool: Pool;

const connectToDatabase = async () => {
  if (!pool) {
    pool = new Pool({
      host: config.database.host,
      port: config.database.port,
      database: config.database.name,
      user: config.database.user,
      password: config.database.password
    });
    
    // Test de connexion
    try {
      const client = await pool.connect();
      console.log('✅ Test de connexion PostgreSQL réussi');
      client.release();
    } catch (err) {
      console.error('❌ Erreur test de connexion:', err);
      throw err;
    }
  }
  return pool;
};

export default connectToDatabase;
