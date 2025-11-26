# Integración Frontend-Backend: EditorJS

## 📋 Resumen de Cambios

Se integró el frontend React con el backend Node.js/Express para persistir el contenido de EditorJS en PostgreSQL.

---

## 🔄 Cambios Realizados

### 1. **Nuevo Archivo: `src/services/api.ts`**

Servicio centralizado para comunicarse con el backend.

**Funciones creadas:**
- `saveContent(title, content)` - Guarda nuevo contenido
- `getAllContent()` - Obtiene todos los contenidos
- `getContentById(id)` - Obtiene un contenido específico
- `updateContent(id, title, content)` - Actualiza contenido existente
- `deleteContent(id)` - Elimina contenido

**Tipos TypeScript:**
```typescript
interface EditorContent {
  id?: number;
  title: string;
  content: any;
  created_at?: string;
  updated_at?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
```

**Configuración:**
```typescript
const API_URL = 'http://localhost:3001/api';
```

---

### 2. **Actualización: `src/App.tsx`**

#### Estados agregados:
```typescript
const [savedContents, setSavedContents] = useState<EditorContent[]>([]);
const [title, setTitle] = useState<string>('');
const [message, setMessage] = useState<string>('');
```

#### Funciones agregadas:

**a) `loadContents()` - Cargar lista de contenidos**
```typescript
const loadContents = async () => {
  const response = await getAllContent();
  if (response.success && response.data) {
    setSavedContents(response.data);
  }
};
```
- Se ejecuta automáticamente al iniciar la app
- Actualiza la lista en el sidebar izquierdo

**b) `handleSave()` - Guardar en backend (actualizada)**
```typescript
const handleSave = async () => {
  // 1. Valida que haya un título
  if (!title.trim()) {
    setMessage('⚠️ Por favor ingresa un título');
    return;
  }

  // 2. Obtiene datos del editor
  const savedData = await editorRef.current.save();
  
  // 3. Envía al backend
  const response = await saveContent(title, savedData);
  
  // 4. Muestra resultado y recarga lista
  if (response.success) {
    setMessage('✅ Contenido guardado exitosamente');
    loadContents();
  }
};
```

**c) `handleLoad()` - Cargar contenido en el editor**
```typescript
const handleLoad = async (content: EditorContent) => {
  await editorRef.current.render(content.content);
  setTitle(content.title);
  setMessage(`📄 Cargado: ${content.title}`);
};
```
- Se ejecuta al hacer clic en un elemento del sidebar

#### UI actualizada:

**Layout de 2 columnas:**
```
┌─────────────────┬──────────────────────────────┐
│  Sidebar        │  Editor Principal            │
│  (300px)        │  (flex: 1)                   │
│                 │                              │
│  📚 Contenidos  │  Título: [input]            │
│  Guardados      │                              │
│                 │  [EditorJS]                  │
│  • Item 1       │                              │
│  • Item 2       │  [💾 Guardar en Backend]    │
│  • Item 3       │                              │
│                 │  [JSON Output]               │
└─────────────────┴──────────────────────────────┘
```

**Componentes nuevos:**
1. **Sidebar izquierdo** - Lista de contenidos guardados (clickeable)
2. **Input de título** - Campo obligatorio antes de guardar
3. **Mensajes de estado** - Feedback visual (✅❌⚠️)
4. **Output JSON** - Muestra la respuesta del servidor

---

## 🔌 Flujo de Comunicación

### Guardar Contenido:
```
Usuario escribe → Click "Guardar" → editor.save()
    ↓
Frontend valida título → fetch POST /api/content
    ↓
Backend guarda en PostgreSQL → Retorna {success: true, data: {...}}
    ↓
Frontend muestra mensaje + actualiza lista
```

### Cargar Contenido:
```
Usuario abre app → loadContents() → fetch GET /api/content
    ↓
Backend consulta BD → Retorna lista de contenidos
    ↓
Frontend muestra en sidebar
    ↓
Usuario click en item → handleLoad() → editor.render(data)
```

---

## 🚀 Cómo Usar

### 1. Iniciar Backend
```bash
cd backend
npm run dev
```
**Puerto:** `http://localhost:3001`

### 2. Iniciar Frontend
```bash
cd ..
npm run dev
```
**Puerto:** `http://localhost:5173` (o el que asigne Vite)

### 3. Flujo de Usuario

**Crear contenido:**
1. Ingresa un título en el input superior
2. Escribe contenido en el editor
3. Presiona "💾 Guardar en Backend"
4. Verás el mensaje "✅ Contenido guardado exitosamente"
5. El nuevo item aparecerá en el sidebar

**Cargar contenido:**
1. Haz clic en cualquier item del sidebar izquierdo
2. El contenido se cargará automáticamente en el editor
3. Puedes editarlo y guardarlo nuevamente

---

## 📦 Endpoints Utilizados

| Método | Endpoint | Descripción | Uso en Frontend |
|--------|----------|-------------|-----------------|
| `POST` | `/api/content` | Crear contenido | `handleSave()` |
| `GET` | `/api/content` | Listar todos | `loadContents()` |
| `GET` | `/api/content/:id` | Obtener uno | No usado aún |
| `PUT` | `/api/content/:id` | Actualizar | No usado aún |
| `DELETE` | `/api/content/:id` | Eliminar | No usado aún |

---

## 🔧 Configuración Importante

### CORS (Backend ya configurado)
```typescript
// backend/src/server.ts
app.use(cors()); // Permite peticiones desde http://localhost:5173
```

### Variables de Entorno
```bash
# backend/.env
PORT=3001
DB_HOST=host.docker.internal  # Para Docker
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=editorjs_db
```

---

## 🐛 Solución de Problemas

### Error: "Failed to fetch"
- ✅ Verifica que el backend esté corriendo en `http://localhost:3001`
- ✅ Revisa la consola del backend para errores
- ✅ Asegúrate que CORS esté habilitado

### Error: "ECONNREFUSED" (Backend → PostgreSQL)
- ✅ PostgreSQL debe estar corriendo
- ✅ En Docker usa `DB_HOST=host.docker.internal`
- ✅ Verifica credenciales en `.env`

### Contenidos no aparecen en el sidebar
- ✅ Verifica que `getAllContent()` retorne datos
- ✅ Revisa la consola del navegador para errores
- ✅ Comprueba que la tabla `editor_content` exista en PostgreSQL

---

## 📝 Próximas Mejoras (Opcionales)

- [ ] Implementar actualización de contenidos existentes
- [ ] Agregar botón de eliminar en el sidebar
- [ ] Paginación para muchos contenidos
- [ ] Búsqueda/filtrado de contenidos
- [ ] Autosave cada X segundos
- [ ] Manejo de imágenes con upload al servidor

---

## 🎯 Diferencias Clave: Antes vs Después

| Aspecto | Antes | Después |
|---------|-------|---------|
| **Persistencia** | Solo en estado local | PostgreSQL via backend |
| **UI** | Editor simple | Editor + Sidebar + Lista |
| **Guardar** | `JSON.stringify()` | `POST /api/content` |
| **Cargar** | No disponible | Click en sidebar |
| **Feedback** | Console.log | Mensajes visuales |
| **Título** | No requerido | Input obligatorio |

---

## 📚 Archivos Modificados/Creados

```
src/
├── services/
│   └── api.ts              ← NUEVO: Servicio de API
├── App.tsx                 ← MODIFICADO: Integración completa
└── tools/
    ├── SimpleImage.ts
    └── SimpleImage.css

backend/
├── src/
│   ├── server.ts
│   ├── config/bd.ts
│   ├── controllers/editorController.ts
│   └── routes/editorRoutes.ts
└── .env
```

---

## ✅ Checklist de Implementación

- [x] Crear servicio `api.ts`
- [x] Agregar estados para título, lista y mensajes
- [x] Implementar `loadContents()` al iniciar
- [x] Actualizar `handleSave()` para usar backend
- [x] Crear `handleLoad()` para cargar contenido
- [x] Diseñar UI de 2 columnas
- [x] Agregar sidebar con lista clickeable
- [x] Agregar input de título obligatorio
- [x] Agregar mensajes de estado visuales
- [x] Mantener output JSON para debugging

---

**🎉 Integración completada exitosamente!**
