import { Request, Response } from 'express';
import pool from '../config/bd.js';

// Guardar contenido del editor
export const saveContent = async (req: Request, res: Response) => {
  try {
    const { title, content } = req.body;
    
    const query = `
      INSERT INTO editor_content (title, content, created_at, updated_at)
      VALUES ($1, $2, NOW(), NOW())
      RETURNING *
    `;
    
    const result = await pool.query(query, [title, JSON.stringify(content)]);
    
    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al guardar contenido:', error);
    res.status(500).json({
      success: false,
      error: 'Error al guardar el contenido'
    });
  }
};

// Obtener todo el contenido
export const getContent = async (req: Request, res: Response) => {
  try {
    const query = 'SELECT * FROM editor_content ORDER BY created_at DESC';
    const result = await pool.query(query);
    
    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener contenido:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener el contenido'
    });
  }
};

// Obtener contenido por ID
export const getContentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const query = 'SELECT * FROM editor_content WHERE id = $1';
    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Contenido no encontrado'
      });
    }
    
    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al obtener contenido:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener el contenido'
    });
  }
};

// Actualizar contenido
export const updateContent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    
    const query = `
      UPDATE editor_content
      SET title = $1, content = $2, updated_at = NOW()
      WHERE id = $3
      RETURNING *
    `;
    
    const result = await pool.query(query, [title, JSON.stringify(content), id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Contenido no encontrado'
      });
    }
    
    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar contenido:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar el contenido'
    });
  }
};

// Eliminar contenido
export const deleteContent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const query = 'DELETE FROM editor_content WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Contenido no encontrado'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Contenido eliminado correctamente'
    });
  } catch (error) {
    console.error('Error al eliminar contenido:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar el contenido'
    });
  }
};
