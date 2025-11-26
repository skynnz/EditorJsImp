import { useEffect, useRef, useState } from 'react'
import EditorJS from '@editorjs/editorjs'
import Header from '@editorjs/header'
import List from '@editorjs/list'
import SimpleImage from './tools/SimpleImage'
import CodeTool from '@editorjs/code'
// @ts-ignore
import ColorPlugin from 'editorjs-text-color-plugin'
// @ts-ignore
import AlignmentTuneTool from 'editorjs-text-alignment-blocktune'
import Paragraph from '@editorjs/paragraph';
import './tools/SimpleImage.css'
import { saveContent, getAllContent } from './services/api'
import type { EditorContent } from './services/api'

function App() {
  const editorRef = useRef<EditorJS | null>(null);
  const [output, setOutput] = useState<string>('');
  const [savedContents, setSavedContents] = useState<EditorContent[]>([]);
  const [title, setTitle] = useState<string>('');
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    // Inicializar el editor solo si no existe
    if (!editorRef.current) {
      editorRef.current = new EditorJS({
        holder: 'editorjs',
        autofocus: true,
        tools: {
          header: Header,
          list: List,
          image: SimpleImage,
          code: CodeTool,
          Color: {
            class: ColorPlugin,
            config: {
              colorCollections: ['#EC7878','#9C27B0','#673AB7','#3F51B5','#0070FF','#03A9F4','#00BCD4','#4CAF50','#8BC34A','#CDDC39', '#FFF'],
              defaultColor: '#FF1300',
              type: 'text',
              customPicker: true
            }
          },
          Marker: {
            class: ColorPlugin,
            config: {
              defaultColor: '#FFBF00',
              type: 'marker',
              icon: `<svg fill="#000000" height="200px" width="200px" version="1.1" id="Icons" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 32 32" xml:space="preserve"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g> <path d="M17.6,6L6.9,16.7c-0.2,0.2-0.3,0.4-0.3,0.6L6,23.9c0,0.3,0.1,0.6,0.3,0.8C6.5,24.9,6.7,25,7,25c0,0,0.1,0,0.1,0l6.6-0.6 c0.2,0,0.5-0.1,0.6-0.3L25,13.4L17.6,6z"></path> <path d="M26.4,12l1.4-1.4c1.2-1.2,1.1-3.1-0.1-4.3l-3-3c-0.6-0.6-1.3-0.9-2.2-0.9c-0.8,0-1.6,0.3-2.2,0.9L19,4.6L26.4,12z"></path> </g> <g> <path d="M28,29H4c-0.6,0-1-0.4-1-1s0.4-1,1-1h24c0.6,0,1,0.4,1,1S28.6,29,28,29z"></path> </g> </g></svg>`
            }
          },
          anyTuneName: {
            class: AlignmentTuneTool,
            config: {
              default: 'right',
              blocks: {
                header: 'center',
                list: 'right'
              }
            },
          },
          paragraph: {
            class: Paragraph,
            inlineToolbar: true,
            tunes: ['anyTuneName']
          },
        },
        placeholder: "Escribe '/' o entra a '+' para ver las instrucciones",
      });
    }

    // Cargar contenidos guardados al iniciar
    loadContents();

    // Cleanup: destruir el editor cuando el componente se desmonte
    return () => {
      if (editorRef.current && typeof editorRef.current.destroy === 'function') {
        editorRef.current.destroy();
        editorRef.current = null;
      }
    };
  }, []);

  // Cargar todos los contenidos guardados
  const loadContents = async () => {
    const response = await getAllContent();
    if (response.success && response.data) {
      setSavedContents(response.data);
    }
  };

  // Guardar contenido en el backend
  const handleSave = async () => {
    if (!editorRef.current) return;

    if (!title.trim()) {
      setMessage('⚠️ Por favor ingresa un título');
      return;
    }

    try {
      const savedData = await editorRef.current.save();
      
      // Enviar al backend
      const response = await saveContent(title, savedData);
      
      if (response.success) {
        setMessage('✅ Contenido guardado exitosamente');
        setOutput(JSON.stringify(response.data, null, 4));
        setTitle(''); // Limpiar el título
        loadContents(); // Recargar la lista
        
        // Limpiar mensaje después de 3 segundos
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(`❌ Error: ${response.error}`);
      }
    } catch (error) {
      console.error('Error al guardar:', error);
      setMessage('❌ Error al guardar el contenido');
    }
  };

  // Cargar contenido en el editor
  const handleLoad = async (content: EditorContent) => {
    if (!editorRef.current) return;

    try {
      await editorRef.current.render(content.content);
      setTitle(content.title);
      setMessage(`📄 Cargado: ${content.title}`);
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error al cargar:', error);
      setMessage('❌ Error al cargar el contenido');
    }
  };

  return (
    <div style={{ display: 'flex', gap: '20px', padding: '40px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Columna izquierda - Contenidos guardados */}
      <div style={{ 
        width: '300px', 
        padding: '20px', 
        backgroundColor: '#f9f9f9', 
        borderRadius: '8px',
        maxHeight: '80vh',
        overflowY: 'auto'
      }}>
        <h2 style={{ marginBottom: '20px', fontSize: '18px' }}>📚 Contenidos Guardados</h2>
        {savedContents.length === 0 ? (
          <p style={{ color: '#666', fontSize: '14px' }}>No hay contenidos guardados</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {savedContents.map((content) => (
              <div
                key={content.id}
                onClick={() => handleLoad(content)}
                style={{
                  padding: '12px',
                  backgroundColor: '#fff',
                  border: '1px solid #e0e0e0',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f0f7ff';
                  e.currentTarget.style.borderColor = '#4CAF50';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#fff';
                  e.currentTarget.style.borderColor = '#e0e0e0';
                }}
              >
                <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '4px' }}>
                  {content.title}
                </div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  {new Date(content.created_at || '').toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Columna derecha - Editor */}
      <div style={{ flex: 1 }}>
        <h1 style={{ marginBottom: '20px' }}>Editor.js con Backend</h1>
        
        {/* Mensaje de estado */}
        {message && (
          <div style={{
            padding: '10px 15px',
            marginBottom: '15px',
            backgroundColor: message.includes('✅') ? '#d4edda' : message.includes('❌') ? '#f8d7da' : '#fff3cd',
            border: `1px solid ${message.includes('✅') ? '#c3e6cb' : message.includes('❌') ? '#f5c6cb' : '#ffeeba'}`,
            borderRadius: '4px',
            color: message.includes('✅') ? '#155724' : message.includes('❌') ? '#721c24' : '#856404'
          }}>
            {message}
          </div>
        )}

        {/* Input para el título */}
        <input
          type="text"
          placeholder="Título del contenido..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '15px',
            border: '1px solid #e0e0e0',
            borderRadius: '6px',
            fontSize: '16px',
            boxSizing: 'border-box'
          }}
        />

        {/* Editor */}
        <div id="editorjs" style={{ 
          border: '1px solid #e0e0e0', 
          borderRadius: '8px',
          padding: '20px',
          minHeight: '400px',
          backgroundColor: '#fff'
        }}></div>

        {/* Botón de guardar */}
        <button 
          onClick={handleSave} 
          style={{ 
            marginTop: '20px',
            padding: '12px 24px',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: 'bold',
            transition: 'background-color 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#45a049'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#4CAF50'}
        >
          💾 Guardar en Backend
        </button>

        {/* Output JSON */}
        {output && (
          <div style={{ marginTop: '20px' }}>
            <h3 style={{ fontSize: '16px', marginBottom: '10px' }}>Respuesta del servidor:</h3>
            <pre style={{ 
              padding: '15px',
              backgroundColor: '#f4f4f4',
              borderRadius: '6px',
              overflowX: 'auto',
              fontSize: '12px',
              border: '1px solid #ddd'
            }}>
              {output}
            </pre>
          </div>
        )}
      </div>
    </div>    
  )
}

export default App
