const API_URL = 'http://localhost:3001/api';

export interface EditorContent {
  id?: number;
  title: string;
  content: any;
  created_at?: string;
  updated_at?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Guardar nuevo contenido
export const saveContent = async (title: string, content: any): Promise<ApiResponse<EditorContent>> => {
  try {
    const response = await fetch(`${API_URL}/content`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title, content }),
    });
    
    return await response.json();
  } catch (error) {
    console.error('Error al guardar:', error);
    return { success: false, error: 'Error de conexión con el servidor' };
  }
};

// Obtener todos los contenidos
export const getAllContent = async (): Promise<ApiResponse<EditorContent[]>> => {
  try {
    const response = await fetch(`${API_URL}/content`);
    return await response.json();
  } catch (error) {
    console.error('Error al obtener contenidos:', error);
    return { success: false, error: 'Error de conexión con el servidor' };
  }
};

// Obtener contenido por ID
export const getContentById = async (id: number): Promise<ApiResponse<EditorContent>> => {
  try {
    const response = await fetch(`${API_URL}/content/${id}`);
    return await response.json();
  } catch (error) {
    console.error('Error al obtener contenido:', error);
    return { success: false, error: 'Error de conexión con el servidor' };
  }
};

// Actualizar contenido
export const updateContent = async (id: number, title: string, content: any): Promise<ApiResponse<EditorContent>> => {
  try {
    const response = await fetch(`${API_URL}/content/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title, content }),
    });
    
    return await response.json();
  } catch (error) {
    console.error('Error al actualizar:', error);
    return { success: false, error: 'Error de conexión con el servidor' };
  }
};

// Eliminar contenido
export const deleteContent = async (id: number): Promise<ApiResponse<void>> => {
  try {
    const response = await fetch(`${API_URL}/content/${id}`, {
      method: 'DELETE',
    });
    
    return await response.json();
  } catch (error) {
    console.error('Error al eliminar:', error);
    return { success: false, error: 'Error de conexión con el servidor' };
  }
};
