# Parte 3 – Frontend de videojuegos conectado al backend

## Cómo se conecta con el backend

- El frontend (Vue 3 + Axios) ya no usa datos estáticos: toda la información se lee y
  se escribe a través de la API Flask (`http://localhost:5000/api/games`), que a su vez
  la guarda en PostgreSQL.
- `src/services/gamesApi.js` concentra todas las llamadas HTTP (listar, crear,
  editar, eliminar). Tras cada operación de escritura la lista se vuelve a pedir al
  servidor, de modo que lo que se ve en pantalla es siempre lo que hay en la base de datos.
- La URL del backend se configura con la variable `VITE_API_URL` (ver `.env.example`).

## Autenticación (API Key)

- **Lectura (GET)**: pública, no requiere credenciales.
- **Escritura (POST, PUT, DELETE)**: requiere la cabecera `X-API-Key` con la clave
  definida en el backend (variable de entorno `API_KEY`).
- En el frontend, el usuario introduce la clave en la barra superior ("Modo
  administrador"). Se guarda en `sessionStorage` (se borra al cerrar la pestaña) y un
  interceptor de Axios la añade automáticamente a las peticiones de escritura.
- Los botones de añadir, editar y eliminar solo se muestran en modo administrador.
  Si el backend responde 401 (clave incorrecta), se sale del modo administrador y se
  avisa al usuario.
- Limitación: una API Key compartida identifica "quien conoce la clave", no a usuarios
  individuales. Para una aplicación real se usaría JWT o sesiones con usuarios y
  contraseñas (hash) en la base de datos, y HTTPS.

## Subida de imágenes: soluciones planteadas

Actualmente el juego guarda en `image_url` una URL externa. Para poder subir
imágenes/capturas al añadir un juego hay varias opciones:

1. **Archivo en disco del servidor + ruta en la BBDD.** El formulario envía la imagen
   como `multipart/form-data` a un endpoint nuevo (p. ej. `POST /api/upload`, protegido
   con la API Key). Flask valida extensión y tamaño, la guarda en una carpeta `uploads/`
   con un nombre aleatorio (UUID) y devuelve la URL (`/uploads/<archivo>`), que se
   guarda en `image_url`. Flask sirve los archivos con `send_from_directory`.
   *Ventajas*: simple, sin dependencias externas. *Inconvenientes*: los archivos no
   están en la BBDD (hay que incluirlos en las copias de seguridad) y no escala bien
   con varias instancias del servidor.
2. **Imagen dentro de PostgreSQL** (columna `BYTEA` o cadena base64). *Ventajas*: todo
   en un solo sitio y transaccional. *Inconvenientes*: aumenta el tamaño de la BBDD,
   es más lento y el base64 añade ~33 % de peso.
3. **Almacenamiento externo (S3, Cloudinary, Firebase Storage...).** El backend
   genera una URL firmada y el navegador sube la imagen directamente al servicio; en la
   BBDD solo se guarda la URL pública. *Ventajas*: escalable, con CDN.
   *Inconvenientes*: dependencia de un tercero y posible coste.
4. **Solo URL externa** (lo que hay ahora). Lo más simple, pero depende de que la
   imagen siga disponible en otro sitio.

**Solución recomendada para este proyecto:** la opción 1. En el frontend bastaría con
un `<input type="file">` que envíe un `FormData` con Axios, y usar la URL devuelta como
`image_url`.

## Cómo ejecutarlo

```bash
npm install
npm run dev
```

El backend debe estar en marcha (ver README principal).
