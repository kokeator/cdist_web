# Práctica 1C – Frontend Vue + ejercicio2_backend_flask Flask + PostgreSQL

## Contenido del proyecto

| Carpeta | Descripción |
|---|---|
| `1-ejercicio1_api_externa/` | Parte 1: proyecto Vue 3 en blanco que consume la API pública DummyJSON con Axios |
| `2-ejercicio2_backend_flask/` | Parte 2: API REST en Flask conectada a PostgreSQL, con script de test |
| `ejercicio3_frontend/` | Parte 3: aplicación de videojuegos de la P1B conectada al ejercicio2_backend_flask propio |
| `capturas/` | Capturas de pantalla de la funcionalidad |

## Requisitos

- Python 3.10 o superior
- Node.js y npm
- PostgreSQL instalado y en marcha

## 1. Base de datos (PostgreSQL)

PostgreSQL se instaló de forma local. Pasos seguidos:

1. Crear la base de datos `distribuida_db`:
   ```bash
   psql -U postgres -h localhost -c "CREATE DATABASE distribuida_db;"
   ```
2. Crear la tabla y cargar los contenidos iniciales (5 videojuegos) ejecutando el script, desde la carpeta `2-ejercicio2_backend_flask/`:
   ```bash
   psql -U postgres -h localhost -d distribuida_db -f schema.sql
   ```
   (Este script borra y recrea la tabla `games`, por lo que también sirve para restablecer los datos iniciales.)
3. Comprobar que se ha cargado:
   ```bash
   psql -U postgres -h localhost -d distribuida_db -c "SELECT id, title, genre, platform, rating FROM games ORDER BY id;"
   ```

La conexión se configura mediante variables de entorno: `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST` y `DB_PORT`. 
Estas variables permiten configurar la conexión sin incluir credenciales directamente en el código fuente.

## 2. ejercicio2_backend_flask (Flask)

Desde la carpeta `2-ejercicio2_backend_flask/`:

```bash
python -m venv .venv
source .venv/Scripts/activate      # Git Bash en Windows (en Linux/Mac: source .venv/bin/activate)
pip install -r requirements.txt
python app.py
```

El servidor queda en `http://localhost:5000`.

### Endpoints

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/api/games` | Público |
| GET | `/api/games/<id>` | Público |
| GET | `/api/auth/verify` | Requiere API Key |
| POST | `/api/games` | Requiere API Key |
| PUT | `/api/games/<id>` | Requiere API Key |
| DELETE | `/api/games/<id>` | Requiere API Key |

Campos de un juego: `id`, `title`, `genre`, `platform`, `rating`, `image_url`.

### Script de test

Con el servidor en marcha, en otra terminal (con el entorno virtual activado):

```bash
$env:API_KEY="TU_CLAVE"
python test_api.py
```

Comprueba, sin necesidad del frontend, que el listado es público, que crear sin clave devuelve 401, y el flujo completo de crear, consultar, editar y eliminar un juego.

## 3. Frontend de la parte 1 (Axios con DummyJSON)

```bash
cd 1-ejercicio1_api_externa
npm install
npm run dev
```

Muestra la lista de usuarios de `https://dummyjson.com/users` con paginación dinámica (parámetros `limit` y `skip`) y un formulario que envía un `POST` a `/users/add`.

Nota: DummyJSON simula la creación pero no guarda el usuario, por eso la aplicación muestra la respuesta de la API y añade el usuario a la lista solo en local. Al recargar desaparece, es el comportamiento esperado.

## 4. Frontend de la parte 3 (videojuegos conectado al ejercicio2_backend_flask)

Con el ejercicio2_backend_flask en marcha:

```bash
cd ejercicio3_frontend
npm install
npm run dev
```

En el despliegue, `VITE_API_URL` contiene la URL pública del backend Flask. En Render, el backend y el frontend se despliegan como servicios independientes.

Qué cambia respecto a la P1B:

- Los juegos ya no están escritos en el código: se piden a la API con Axios (`src/services/gamesApi.js`).
- Se pueden añadir, editar y eliminar juegos, y los cambios se guardan en PostgreSQL. Tras cada operación la lista se recarga desde el servidor.
- Como el ejercicio2_backend_flask no tiene descripción ni año, la búsqueda se hace por título, género o plataforma; el orden es por nota; y las palabras clave se calculan a partir de género y plataforma.
- Si una imagen no carga, se muestra un recuadro "Sin imagen".

## Mecanismo de autenticación: API Key

- **Lectura (GET):** los endpoints de consulta son públicos y no requieren credenciales.
- **Escritura (POST, PUT, DELETE):** requiere la cabecera HTTP `X-API-Key` con la clave configurada en el servidor.
- **Configuración:** la clave se obtiene exclusivamente mediante la variable de entorno `API_KEY`. No existe una clave predeterminada. El servidor no inicia si esta variable no está configurada.
- **Verificación:** el endpoint `GET /api/auth/verify` permite comprobar si una API Key es válida. Devuelve HTTP 200 si es correcta y HTTP 401 si no lo es.
- **En el frontend:** el usuario introduce la clave en la aplicación. Esta se guarda temporalmente en `sessionStorage` y Axios la añade automáticamente a las peticiones de escritura.
- **CORS:** los orígenes autorizados se configuran mediante la variable de entorno `FRONTEND_ORIGINS`, permitiendo restringir las peticiones al frontend desplegado.
- **Limitaciones:** se utiliza una API Key compartida, que no identifica usuarios individualmente. En una aplicación real se podría implementar autenticación mediante usuarios y contraseñas, sesiones o JWT, junto con HTTPS.

## Subida de imágenes: soluciones planteadas

Actualmente cada juego guarda en `image_url` la dirección de una imagen externa. Para poder subir imágenes o capturas al añadir un juego hay varias opciones:

1. **Archivo en el disco del servidor + ruta en la base de datos.** El formulario envía la imagen como `multipart/form-data` a un endpoint nuevo (por ejemplo `POST /api/upload`, protegido con la API Key). Flask valida la extensión y el tamaño, guarda el archivo en una carpeta `uploads/` con un nombre aleatorio y devuelve su URL, que se guarda en `image_url`. Flask lo sirve con `send_from_directory`. Es simple y no requiere servicios externos, pero los archivos quedan fuera de la base de datos (hay que incluirlos en las copias de seguridad) y escala mal con varias instancias del servidor.
2. **Imagen dentro de PostgreSQL** (columna `BYTEA` o texto en base64). Todo queda en un solo sitio, pero la base de datos crece, es más lenta y el base64 añade un 33 % de peso.
3. **Almacenamiento externo** (Amazon S3, Cloudinary, Firebase Storage...). El navegador sube la imagen al servicio y en la base de datos solo se guarda la URL. Es escalable y rápido con CDN, pero depende de un tercero y puede tener coste.
4. **Solo URL externa** (lo que hay ahora). Es lo más simple, pero depende de que la imagen siga disponible en otra web.

**Solución recomendada para este proyecto:** la opción 1. En el frontend bastaría un `<input type="file">` que envíe un `FormData` con Axios al endpoint de subida y use la URL devuelta como `image_url`.

## Capturas de pantalla (carpeta `capturas/`)

| Archivo | Contenido |
|---|---|
| `01-usuarios-pagina1.png` | Parte 1: lista de usuarios, página 1 |
| `02-usuarios-pagina2.png` | Parte 1: paginación, otra página |
| `03-crear-usuario.png` | Parte 1: formulario y respuesta de la API |
| `04-tabla-inicial.png` | Parte 2: tabla `games` con los datos iniciales |
| `05-api-games.png` | Parte 2: respuesta de `GET /api/games` |
| `06-test-api.png` | Parte 2: ejecución de `test_api.py` |
| `07-catalogo.png` | Parte 3: catálogo cargado desde la API |
| `08-clave-incorrecta.png` | Parte 3: rechazo de una API Key incorrecta |
| `09-modo-admin.png` | Parte 3: modo administrador activo |
| `10-anadir-juego.png` | Parte 3: juego añadido |
| `11-editar-juego.png` | Parte 3: juego editado |
| `12-eliminar-juego.png` | Parte 3: juego eliminado |
| `13-tabla-despues.png` | Parte 3: tabla en PostgreSQL tras las operaciones |
| `14-recarga-persistencia.png` | Parte 3: los cambios persisten tras recargar |
# cdist_web
