import express from 'express';
import { Router } from 'express';
import {
  saveContent,
  getContent,
  getContentById,
  updateContent,
  deleteContent
} from '../controllers/editorController.js';

const router: Router = express.Router();

// Rutas CRUD
router.post('/content', saveContent);           // Crear
router.get('/content', getContent);              // Leer todos
router.get('/content/:id', getContentById);      // Leer uno
router.put('/content/:id', updateContent);       // Actualizar
router.delete('/content/:id', deleteContent);    // Eliminar

export default router;
