import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import editorRoutes from './routes/editorRoutes.js';
import pool from './config/bd.js';

dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas
app.use('/api', editorRoutes);

// Ruta de prueba
app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'API de EditorJS funcionando ✅' });
});

// Inicializar base de datos
const initDB = async () => {
  try {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS editor_content (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255),
        content JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `;
    
    await pool.query(createTableQuery);
    console.log('✅ Tabla editor_content creada o ya existe');
  } catch (error) {
    console.error('❌ Error al crear la tabla:', error);
    process.exit(1);
  }
};

// Iniciar servidor
const startServer = async () => {
  await initDB();
  
  app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
  });
};

startServer();
