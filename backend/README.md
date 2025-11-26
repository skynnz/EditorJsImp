# Backend EditorJS

API REST para guardar y recuperar contenido de EditorJS en PostgreSQL.

## Instalación

```bash
cd backend
npm install
```

## Configuración

1. Copia `.env.example` a `.env`
2. Configura las variables de entorno con tus credenciales de PostgreSQL:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=tu_password
DB_NAME=editorjs_db
```

## Uso

### Desarrollo
```bash
npm run dev
```

### Producción
```bash
npm run build
npm start
```

## Endpoints

### Crear contenido
```
POST /api/content
Body: { "title": "Título", "content": {...} }
```

### Obtener todos
```
GET /api/content
```

### Obtener por ID
```
GET /api/content/:id
```

### Actualizar
```
PUT /api/content/:id
Body: { "title": "Título", "content": {...} }
```

### Eliminar
```
DELETE /api/content/:id
```

## Base de datos

La tabla se crea automáticamente al iniciar el servidor.

**Estructura:**
- `id`: Serial (Primary Key)
- `title`: VARCHAR(255)
- `content`: JSONB
- `created_at`: TIMESTAMP
- `updated_at`: TIMESTAMP
