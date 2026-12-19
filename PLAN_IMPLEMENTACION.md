# Plan de implementación — Adorando al Rey (frontend + API)

> Documento autocontenido para implementar el refactor en distintos contextos:
> una sesión nueva de OpenCode, otro asistente de IA, un desarrollador humano o un flujo de CI.
>
> **Estado actual:** ajustes de API aplicados; **Fases 0, 1, 2 y 3 completadas**. Fases 4 a 8 pendientes.
> La capa API (`src/api`), los normalizadores (`src/lib`), `UserProvider`, `AuthGate` y los guards ya existen; la migración de datos de consumidores se completa en la Fase 4.
>
> **Fecha de referencia:** diciembre de 2026.

---

## 1. Cómo usar este documento en distintos contextos

### Contexto A — Nueva sesión de OpenCode

1. Abre el repositorio en `E:\AdorandoalRey` (Windows) o en su ruta equivalente.
2. Copia el **Prompt maestro** de la sección 3.
3. Pide al agente que ejecute una fase por vez y que se detenga al final de cada una para revisar `lint`, `build` y el resumen de cambios.
4. Usa las secciones 5 a 9 como contrato detallado y criterios de aceptación.

### Contexto B — Otro asistente de IA (Claude, GPT, Gemini, etc.)

Pega el **Prompt maestro** y adjunta o resume:

- La estructura de `cliente/src` y `api/`.
- El contrato de API de la sección 6.
- Los ajustes ya aplicados de la sección 7.
- Las fases de la sección 8.

Si el asistente no tiene acceso al repositorio, indícale que trabaje con los nombres de archivos y contratos de este documento y que no invente endpoints.

### Contexto C — Desarrollador humano

Usa las fases de la sección 8 como checklist. Cada fase tiene tareas y criterios de aceptación. No avances a la siguiente fase si `npm run lint` o `npm run build` fallan.

### Contexto D — CI / automatización

Comandos base:

```bash
cd cliente
npm ci
npm run lint
npm run test:run
npm run build

cd ../api
npm ci
npm start
```

El frontend no tiene tests todavía; la Fase 8 los incorpora. La API no tiene script de test; la validación actual es sintáctica y de endpoints.

### Reglas para cualquier contexto

- No cambies el diseño visual, los textos en español ni las rutas existentes sin autorización.
- No añadas secretos al repositorio. `api/.env` está versionado: trátalo como deuda de seguridad y no copies sus valores en documentación, issues o prompts.
- No ejecutes `sequelize.sync({ alter: true })` ni cambios de esquema sin autorización: el proyecto no tiene migraciones.
- No borres cambios locales sin revisar `git status` y `git diff`.
- Mantén compatibilidad con la cookie `access_token` y con `withCredentials: true`.
- Si un cambio de backend afecta al contrato, actualiza la sección 6 de este documento.

---

## 2. Resumen ejecutivo

### Objetivo

Refactorizar `cliente/` para eliminar bugs, duplicidad de peticiones, código muerto y estados de carga incompletos, usando:

- Un `UserProvider`/`AuthProvider` robusto para sesión y usuario.
- Un `PostsProvider` con caché, deduplicación y mutaciones.
- Una capa única de API.
- Guards de rutas y estados de `loading`/error/empty consistentes.
- Ajustes de API ya aplicados para sesión saneada, listas vacías, fechas y likes idempotentes.

### Resultado esperado

- Home hace **una sola** petición de posts.
- Single hace **una sola** petición del post.
- Dar like o comentar no dispara GET adicionales.
- Editar perfil no cierra sesión.
- `/write` y `/edit` están protegidas.
- `npm run lint` y `npm run build` pasan.
- Hay tests que verifican deduplicación, auth, guards y flujos críticos.

### Fuera de alcance inicial

- Rediseño visual.
- Migración a TypeScript.
- Migración a React Query/SWR.
- Cambios de esquema de base de datos.
- Reescritura completa del backend.
- Sustituir Firebase Storage.

---

## 3. Prompt maestro (copiar y pegar)

```text
Actúa como ingeniero frontend senior con experiencia en React 18, Vite, Express y
Sequelize. Trabaja en el repositorio Adorando al Rey.

REPOSITORIO
- Windows: E:\AdorandoalRey
- Unix: /ruta/a/AdorandoalRey
- Frontend: cliente/ (React 18 + Vite, JavaScript, SCSS, React Router 6)
- Backend: api/ (CommonJS, Express, Sequelize, PostgreSQL en desarrollo)
- No hay manifiesto raíz, CI ni suite de tests.

OBJETIVO
Refactorizar cliente/ para eliminar bugs, duplicidad de llamadas al backend,
código muerto y estados de carga incompletos. Mantener el diseño y los textos en
español. Usar un UserProvider y un PostsProvider con caché/deduplicación. Añadir
loading, error y empty states. Proteger rutas privadas. Dejar lint y build en
verde. Añadir tests de los flujos críticos.

CONTEXTO API YA APLICADO
- GET /api/auth/me devuelve el usuario autenticado saneado (sin password).
- GET /api/user/edit devuelve el usuario saneado.
- PUT /api/user/edit devuelve { message, user }.
- POST /api/auth/login devuelve el usuario saneado y setea la cookie httpOnly.
- GET /api/posts devuelve [] si no hay posts.
- PUT /api/posts/:id persiste date.
- POST de like es idempotente.
- Comentarios/respuestas vacíos se rechazan con 400.
- La cookie es Secure/SameSite=None en producción y lax en desarrollo.
- El cliente debe usar withCredentials: true.
- No existe GET /api/auth/user: no lo uses.

REGLAS
- No cambies el diseño ni las rutas.
- No introduzcas React Query, SWR ni otra librería de datos.
- Dependencias runtime nuevas solo si son imprescindibles: dompurify para
  sanitizar HTML y react-share si se mantiene Share.
- No añadas PropTypes masivos; ajusta ESLint de forma coherente.
- Cada fase termina con npm run lint y npm run build en verde.
- Revisa git status antes de empezar y no sobrescribas trabajo local.
- No toques api/ salvo que una tarea lo indique; los ajustes de API ya están
  aplicados.
- No expongas secretos de api/.env.

FASE 0 — Línea base
- Ejecuta git status, npm run lint y npm run build.
- Documenta rutas y endpoints.
- Elimina del control de versiones .vite/deps y archivos generados.
- Elimina cliente/src/package.json, cliente/src/package-lock.json y
  cliente/public/favicon_io (1).zip si no se usan.
- No cambies comportamiento.

FASE 1 — Capa API
- Crea src/api/client.js con axios único, baseURL, withCredentials, timeout,
  cancelación y normalización de errores.
- Crea src/api/posts.js, src/api/auth.js y src/api/users.js.
- Crea src/lib/normalize.js con normalizePost, toArray, getApiErrorMessage y
  sanitizeHtml.
- Maneja 401 con un handler registrable desde el provider.
- Al final no debe quedar axios fuera de src/api/.

FASE 2 — UserProvider
- Refactoriza authContext a UserProvider con useAuth.
- Estado: user, status (booting/authenticated/anonymous), error; deriva
  isAuthenticated e isAdmin.
- Bootstrap con GET /api/auth/me. 401 => anonymous. Error de red => conserva
  caché y marca stale; no cierres sesión.
- login, register, logout, refreshUser, updateUser con useCallback y value
  memoizado.
- Persistencia segura y versionada en localStorage; try/catch.
- Elimina showUserEdit del contexto.
- Temporizador de inactividad con throttle y listeners pasivos.
- logout sin window.location.href; navegan los llamadores.
- Crea RequireAuth, RequireAdmin y AuthGate.
- Login/Register con isSubmitting y error normalizado.

FASE 3 — PostsProvider
- Crea PostsProvider y hooks usePosts/usePost.
- Caché de lista y por id, estado, error, lastFetched y mapa de peticiones en vuelo.
- fetchPosts/fetchPost deduplicados; force para refrescar; abortar búsquedas.
- Normaliza links/arrays; 404/lista vacía => [].
- Mutaciones: createPost, updatePost, deletePost, toggleLike optimista con
  rollback, addComment, deleteComment, addReply, deleteReply.
- Deriva latestPosts, relatedPosts, postsByDate sin mutar el estado.
- Crea usePostSearch con debounce 400 ms, mínimo 2 caracteres, AbortController
  y descarte de respuestas viejas.

FASE 4 — Migración y loading
- Home/Blogcards/SocialCards: una sola petición; skeleton, empty y error.
- Blogs: lista del provider, reset de paginación, loading/error/vacío.
- Single: useParams + usePost; una sola carga; sin scroll duplicado.
- Likes: datos del post cacheado, optimista, sin GET extra, accesible.
- Comment/Responses: datos cacheados y mutaciones; sin GET extra; sin props muertas.
- Menu: deriva relacionados de la caché; excluye el post actual; sin fetch propio.
- Search: estado local, mínimo 2 caracteres, cancelación, resultados clicables.
- Write/EditUser: API/mutaciones, guards, isSubmitting, object URL con limpieza.
- Contactus: inputs controlados, message obligatorio, loading y reset real.
- NavBar: useAuth, dropdown con cierre exterior y aria-expanded.
- Mueve ToastContainer al root.

FASE 5 — Bugs
- Sustituye la llamada inexistente a /api/auth/user por el provider.
- Corrige SingleFooter: notifytologin/navigate no definidos.
- Corrige Comment: Link de login con onClick={login}.
- Normaliza links con helper seguro.
- Sanitiza HTML de Quill con DOMPurify.
- EditUser: object URL en efecto con revocación; sin estado state redundante;
  username readOnly; actualiza contexto con response.user.
- Write: módulos Quill fuera del componente; normaliza links; sin doble toast.
- Login/Register: error seguro y loading.
- Contactus: reset real y sin doble toast/error.
- Menu: copia antes de ordenar/mezclar.
- Footer: target="_blank", rel="noopener noreferrer", sin href="#".
- Loading: className, retardo anti-flash.
- FRONT_URL: window.location.origin en desarrollo.
- Confirmación antes de eliminar posts.

FASE 6 — Limpieza
- Elimina imports, estados, props y código comentado sin uso.
- Elimina console.log de depuración.
- Elimina assets sin referencia y dependencias sin uso.
- Declara react-share directamente si se mantiene Share; elimina react-share-social.
- SCSS: tokens, mixins, breakpoints, @use, import global una sola vez,
  Font Awesome en todas las rutas, nesting máximo 3, sin !important innecesario.
- Consolida App.css, index.css y style.scss.

FASE 7 — Rendimiento
- Comprime imágenes grandes a WebP/AVIF; width/height; lazy; decoding async.
- Precarga solo el hero.
- ReactQuill y ReactPlayer en rutas lazy.
- Firebase solo al subir imagen.
- Memoiza contextos/componentes caros; hoist de constantes.
- Documenta tamaño del bundle antes/después.

FASE 8 — Pruebas
- Configura Vitest + React Testing Library + MSW + jsdom.
- Añade scripts test y test:run; Playwright opcional para smoke E2E.
- Tests obligatorios:
  1. Normalización de posts.
  2. UserProvider: 200/401/500, localStorage corrupto, login, logout, edición.
  3. PostsProvider: deduplicación, caché, mutaciones, like con rollback.
  4. Guards de /write y /edit.
  5. Search: mínimo 2, debounce, respuestas viejas.
  6. Home/Single: una petición; sin GET extra por like/comentario.
  7. Comment: Link de login no ejecuta login.
  8. Contactus: reset y botón deshabilitado.
- QA manual: rutas x roles, recarga, cookie expirada, 500, sin red, base vacía,
  móvil 360/768, desktop 1440, teclado, foco, enlaces de compartir, contacto.
- Comandos finales:
  cd cliente && npm ci && npm run lint && npm run test:run && npm run build

DEFINICIÓN DE HECHO
- No queda axios fuera de src/api.
- No queda /api/auth/user.
- No quedan variables indefinidas ni rutas privadas sin guard.
- No quedan HTML sin sanitizar ni object URLs sin revocar.
- Loading/error/empty existen en Home, Blogs, Single, Search, Write, EditUser y Contact.
- lint, tests y build pasan.
- Se documentan las deudas: email Gmail, .env versionado, posible restricción
  admin en API, paginación server-side.
```

---

## 4. Contexto técnico y mapa del repositorio

### Estructura relevante

```text
AdorandoalRey/
├── api/
│   ├── index.js
│   ├── config.js
│   ├── db.js
│   ├── controllers/
│   │   ├── auth.js
│   │   ├── post.js
│   │   └── user.js
│   ├── models/
│   │   ├── Users.js
│   │   ├── Posts.js
│   │   ├── Comments.js
│   │   ├── CommentsResponse.js
│   │   └── Heart.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── posts.js
│   │   ├── users.js
│   │   └── email.js
│   └── utils/
│       ├── auth.js
│       ├── authCookie.js
│       └── sanitizeUser.js
├── cliente/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── config.js
│   │   ├── context/authContext.jsx
│   │   ├── api/                 # crear en Fase 1
│   │   ├── lib/                 # crear en Fase 1
│   │   ├── hooks/               # crear en Fase 3
│   │   ├── components/
│   │   └── pages/
│   ├── package.json
│   └── vite.config.js
├── vercel.json
└── AGENTS.md
```

### Stack y comandos

| Área | Tecnología | Comando |
|---|---|---|
| Frontend | React 18, Vite, SCSS, React Router 6 | `cd cliente && npm run dev` |
| Frontend build | Vite | `cd cliente && npm run build` |
| Frontend lint | ESLint, `--max-warnings 0` | `cd cliente && npm run lint` |
| Backend | Express, Sequelize, PostgreSQL en dev | `cd api && npm run dev` |
| Backend start | Node 18.18.0 | `cd api && npm start` |

- Frontend: `http://localhost:5173`.
- API: `http://localhost:4000`.
- No hay proxy de Vite; el frontend llama directo a `API_URL`.
- `cliente/src/config.js` usa `VITE_API_URL`, luego producción y finalmente localhost.
- `FRONT_URL` debe usar `window.location.origin` en desarrollo para no compartir enlaces a producción.
- La API usa `sequelize.sync({ alter: false })`; no hay migraciones.
- Las imágenes se suben directo a Firebase Storage desde el navegador; la API solo recibe la URL.
- Los textos de interfaz y errores están en español.

### Autenticación

- Cookie `access_token` httpOnly.
- El frontend debe enviar `withCredentials: true`.
- El JWT se firma con `JWT_SECRET` o el fallback `"jwtkey"`.
- En desarrollo la cookie es `sameSite=lax` y `secure=false`; en producción `none`/`true`.
- `GET /api/auth/me` es el endpoint de bootstrap de sesión.
- No usar `GET /api/auth/user`; no existe.

### Notas por entorno

| Entorno | Consideraciones |
|---|---|
| Windows / PowerShell | Rutas con `E:\...`; usar `npm --prefix` si se ejecuta desde la raíz. Evitar `rm -rf`; usar `Remove-Item`. |
| Linux/macOS | Ajustar rutas; `npm ci` funciona igual. Cuidado con mayúsculas en imports. |
| Desarrollo | PostgreSQL local en `localhost:5432`; base `adorandoalrey`; API en 4000; Vite en 5173. |
| Producción | `NODE_ENV=production`; CORS usa `FRONTEND_URL`; revisar si el dialecto real es MySQL o PostgreSQL/Neon antes de tocar `config.js`. |
| CI | No hay workflow; añadir lint/test/build. No ejecutar la API si no hay base de datos. |
| Sin red | La app debe mostrar error/empty, no pantallas en blanco. |

---

## 5. Diagnóstico actual (punto de partida)

### Estado de calidad

- Build: correcto.
- Lint: **124 errores y 3 warnings** en 26 archivos.
- Reglas principales: `no-unused-vars` (49), `react/prop-types` (48), `react/no-unknown-property` (19), `no-undef` (2), `react/jsx-key` (2), `react-hooks/exhaustive-deps` (2).
- Bundle: `index` ~410 KB (133 KB gzip), `Home` ~109 KB, `Write` ~241 KB.
- Imágenes de hasta ~2.1 MB.
- Sin tests ni CI.

### Flujo y peticiones duplicadas

| Pantalla | Situación actual | Objetivo |
|---|---|---|
| Home | `Blogcards` y `SocialCards` piden `GET /api/posts/` por separado | Una sola petición vía `PostsProvider` |
| Single | `Single`, `Likes` y `Comment` piden el post; `Menu` pide todos | Una petición del post; comentarios/likes desde caché; relacionados desde lista cacheada |
| Blogs | Pide lista; paginación local; errores silenciados | Provider, loading/error/empty, reset de página |
| Search | GET por debounce sin abortar; estado global `showUserEdit` | Hook local con cancelación y descarte de respuestas viejas |
| EditUser | GET/PUT y `refreshUserData` a endpoint inexistente | `GET /api/auth/me` + `PUT /api/user/edit` y merge de `user` |
| Likes | GET del post y GET posterior al POST | Datos del post y actualización optimista |

### Bugs críticos y altos

1. `refreshUserData` llamaba a `/api/auth/user`, inexistente; después de editar perfil deslogueaba.
2. `SingleFooter` usaba `notifytologin` y `navigate` no definidos.
3. `Comment` ejecutaba `login` al hacer clic en el Link de inicio de sesión.
4. `/write` y `/edit` no tenían guards.
5. La sesión confiaba en `localStorage` sin validar cookie.
6. `GET /api/user/edit` devolvía el hash de la contraseña; ya corregido en API.
7. HTML de Quill se insertaba sin sanitizar.
8. `EditUser` creaba object URLs en cada render sin revocarlas.
9. `JSON.parse(post.links)` sin protección.
10. `Contactus` tenía inputs no controlados y el reset no limpiaba el DOM.
11. Likes podía duplicar peticiones y desincronizar el contador.
12. Login/Register asumían `err.response.data` y no tenían loading.
13. `Menu` mutaba el estado con `sort()`.
14. No había confirmación de borrado en Single.
15. `Footer` usaba `target="blanket"`, `href="#"` y `class` en JSX.
16. `Loading` usaba `class` y un `setTimeout` sin retardo.
17. `ToastContainer` no existía en `/login` ni `/register`.
18. `updatePost` ignoraba `date`; ya corregido en API.
19. `getPosts` devolvía 404 con lista vacía; ya corregido.
20. `DB_DIALECT` se importaba mal y PostgreSQL no usaba `iLike`; ya corregido.

### Código muerto y dependencias

- `cliente/src/package.json`, `cliente/src/package-lock.json`, `.vite/deps`, `favicon_io (1).zip`.
- Assets sin referencia: `logo1.png`, `write-facebook.png`, `write-spotify.png`, `write-twitter.png`, `write-youtobe.png`, `AboutMe/yasmira-1.jpg`, `background/001.png`, `background/footer.png`, `background/social media.png`.
- Dependencias sin uso: `antd`, `@mui/material`, `@emotion/react`, `@emotion/styled`, `react-select`, `moment-timezone`, `install`, `npm`, `babel-plugin-macros`, `react-share-social`.
- `Share.jsx` importa `react-share` sin declararlo directamente.
- Imports/estados sin uso: `React` en muchos archivos, `repliesData`, `showUserEdit`, `isFocused`, `location`/`navigate` en `Menu`, etc.
- Código comentado en `Home.jsx`; `console.log()` en `Likes.jsx`.

### SCSS y rendimiento

- Variables duplicadas en casi todos los `.scss`.
- `style.scss` se importa solo desde Home, pero contiene fuentes y Font Awesome usados por el Footer en todas las rutas.
- `@import` deprecado; nesting alto (`Single.scss` 77 bloques con 8+ espacios; `Aboutme.scss` 50); 6 `!important`.
- `App.css`, `index.css` y `style.scss` se solapan.
- Imágenes sin `srcset`, sin dimensiones explícitas y con formatos pesados.

---

## 6. Contrato de API (actualizado)

### Convenciones generales

- Base URL desarrollo: `http://localhost:4000`.
- Autenticación: cookie `access_token` httpOnly.
- El cliente debe usar `withCredentials: true`.
- IDs: UUID.
- Fechas: ISO 8601.
- `links`: objeto JSON con `spotify`, `youtobe`, `podimo`.
- Errores: mayoritariamente strings JSON; el frontend debe normalizarlos.
- El backend devuelve `500` con mensajes genéricos; no mostrar detalles internos al usuario.

### Endpoints de autenticación y usuario

| Método | Ruta | Auth | Respuesta correcta | Errores |
|---|---|---|---|---|
| POST | `/api/auth/register` | No | `200 "Usuario creado con éxito"` | 400 validación, 409 existente, 500 |
| POST | `/api/auth/login` | No | `200` usuario saneado + cookie | 400, 404, 500 |
| POST | `/api/auth/logout` | Cookie | `204` | 500 |
| GET | `/api/auth/me` | Cookie | `200` usuario saneado | 401, 404 |
| GET | `/api/user/edit` | Cookie | `200` usuario saneado | 401, 404 |
| PUT | `/api/user/edit` | Cookie | `200 { message, user }` | 401, 404, 500 |

Usuario saneado:

```json
{
  "id": "uuid",
  "username": "Reyes",
  "email": "correo@ejemplo.com",
  "admin": true,
  "image": "https://...",
  "name": "Nombre",
  "lastName": "Apellido"
}
```

No incluye `password`.

### Endpoints de posts

| Método | Ruta | Auth | Respuesta correcta | Errores |
|---|---|---|---|---|
| GET | `/api/posts` | No | `200` array; `[]` si no hay | 500 |
| GET | `/api/posts/search?title=` | No | `200 { posts: [] }` | 400 sin título, 500 |
| GET | `/api/posts/:id` | No | `200` post con user/comments/replies/hearts | 404, 500 |
| POST | `/api/posts` | Cookie | `200 "Post creado con éxito!"` | 401, 500 |
| PUT | `/api/posts/:id` | Cookie + dueño | `200 "Post actualizado con éxito!"` | 401, 404, 500 |
| DELETE | `/api/posts/:id` | Cookie + dueño | `200 "Post eliminado con éxito!"` | 401, 404, 500 |

`GET /api/posts` incluye `hearts` con `{ id, heart }`. No incluye `user`.
`GET /api/posts/:id` incluye:

- `user`: `id`, `username`, `image`.
- `comments`: `id`, `comments`, `updatedAt`, `commenter`, `replies`.
- `replies`: `id`, `comments`, `createdAt`, `userComments`.
- `hearts`: `id`, `heart`, `userHearts` (`id`, `username`, `image`).

### Comentarios, respuestas y likes

| Método | Ruta | Body | Respuesta | Errores |
|---|---|---|---|---|
| POST | `/api/posts/:postId` | `{ postId, text }` | `201` comentario | 400 vacío, 401, 404, 500 |
| DELETE | `/api/posts/:postId/:commentId` | — | `204` | 401, 403, 404, 500 |
| POST | `/api/posts/:postId/response` | `{ commentid, text }` | `201` respuesta | 400 vacío, 401, 404, 500 |
| DELETE | `/api/posts/:postId/response/:replyId` | — | `204` | 401, 403, 404, 500 |
| POST | `/api/posts/:postId/:hearts` | `{ heart, postid }` | `201` heart o `200` existente | 401, 404, 500 |
| DELETE | `/api/posts/:postId/:hearts/:heartId` | — | `204` | 401, 403, 404, 500 |

El like es idempotente: si el usuario ya dio like, no se crea un duplicado.

### Email

| Método | Ruta | Body | Respuesta |
|---|---|---|---|
| POST | `/api/email/contact` | `firstName`, `lastName`, `email`, `phone`, `message` | JSON |

**Deuda pendiente:** el transporte de Gmail falla con `534-5.7.9 WebLoginRequired`. Además, el endpoint devuelve `200` con el objeto de error en algunos fallos; debería devolver `500` y un mensaje controlado.

---

## 7. Ajustes de API

### 7.1 Aplicados

- `GET /api/auth/me` añadido.
- `sanitizeUser` centralizado; se elimina `password` de:
  - login,
  - `/api/auth/me`,
  - `GET /api/user/edit`,
  - `PUT /api/user/edit`.
- `PUT /api/user/edit` devuelve `{ message, user }`.
- Registro:
  - valida campos, email y contraseña mínima de 6;
  - detecta duplicados por email **o** username con `Op.or`.
- Cookies:
  - opciones centralizadas en `api/utils/authCookie.js`;
  - desarrollo: `secure=false`, `sameSite=lax`;
  - producción: `secure=true`, `sameSite=none`;
  - logout usa las mismas opciones.
- JWT:
  - secreto desde `JWT_SECRET`, fallback `"jwtkey"`.
- Posts:
  - `GET /api/posts` devuelve `200 []` si no hay;
  - `PUT /api/posts/:id` persiste `date`;
  - `DB_DIALECT` se desestructura correctamente (`Op.iLike` en PostgreSQL).
- Likes:
  - POST idempotente.
- Comentarios/respuestas:
  - `trim` y rechazo de vacíos con `400`;
  - sin `console.log` de depuración.
- Rutas con parámetros nombrados:
  - `/:postId/:commentId`;
  - `/:postId/response/:replyId`;
  - `/:postId/:hearts/:heartId`.
- Utilidades nuevas:
  - `api/utils/auth.js`;
  - `api/utils/authCookie.js`;
  - `api/utils/sanitizeUser.js`.

### 7.2 Verificación ejecutada

- `node --check` en todos los archivos modificados.
- API levantada contra PostgreSQL local.
- `GET /api/auth/me` sin cookie → `401`.
- `GET /api/user/edit` sin cookie → `401`.
- `GET /api/posts` → `200` con array.
- `POST /api/auth/login` con body vacío → `400`.
- Con JWT firmado:
  - `GET /api/auth/me` → `200`, sin `password`.
  - `GET /api/user/edit` → `200`, sin `password`.
- El servidor de prueba se detuvo.

### 7.3 Pendientes recomendados de API

No bloquean el frontend, pero completan el trabajo:

1. **Email**
   - Corregir credenciales/app password de Gmail.
   - Devolver `500` si `sendMail` falla.
   - No devolver el objeto de error crudo.
   - Escapar HTML del mensaje o enviar texto plano.
   - Añadir rate limit básico.

2. **Autorización de escritura**
   - `POST/PUT/DELETE /api/posts` solo valida cookie/dueño. Si el sitio es solo admin, exigir `admin === true` también en backend.
   - Decidir si un usuario no admin puede tener posts propios; si no, restringir.

3. **Validación de posts**
   - Validar `title`, `desc`, `img` y `date` en create/update.
   - Devolver `400` con errores claros.
   - Considerar devolver el post actualizado en `PUT` para evitar refetch.

4. **Búsqueda**
   - `GET /api/posts/search` incluye comments/replies/hearts completos para cada resultado; para el buscador solo se necesita `id`, `title`, `date` y un extracto. Reducir atributos para bajar payload.

5. **Usuarios**
   - Validar email único al actualizar perfil.
   - Evitar que un usuario cambie su email al de otro.
   - Considerar `expiresIn` del JWT y rotación de secreto.

6. **Seguridad de configuración**
   - `api/.env` está versionado con credenciales. Rotar secretos y moverlos fuera del repo.
   - No usar el fallback `"jwtkey"` en producción; exigir `JWT_SECRET`.
   - Revisar si producción realmente usa MySQL o PostgreSQL/Neon; `config.js` fuerza MySQL en producción.

7. **Observabilidad**
   - Añadir un manejador 404 JSON y un error handler central.
   - Evitar `contactEmail.verify` al iniciar si las credenciales no están listas; registrar advertencia sin bloquear.

---

## 8. Plan por fases

### Fase 0 — Línea base y limpieza segura ✅ COMPLETADA

**Objetivo:** congelar el estado actual y eliminar artefactos sin cambiar comportamiento.

Tareas:

- Ejecutar `git status`, `npm run lint`, `npm run build` y guardar resultados.
- Confirmar que no hay cambios locales sin commitear que se puedan perder.
- Eliminar del control de versiones `.vite/deps`.
- Eliminar `cliente/src/package.json`, `cliente/src/package-lock.json` y `cliente/public/favicon_io (1).zip` si no se usan.
- Añadir a `.gitignore` las rutas generadas que falten.
- Documentar rutas y endpoints actuales.

Aceptación:

- Build correcto.
- Sin cambios visuales.
- Árbol limpio de artefactos generados.

---

### Fase 1 — Capa API y normalización ✅ COMPLETADA

**Objetivo:** una sola puerta de entrada al backend.

Tareas:

- Crear `cliente/src/api/client.js`:
  - instancia única de axios;
  - `baseURL` desde config;
  - `withCredentials: true`;
  - timeout;
  - soporte de `AbortSignal`;
  - interceptor de errores;
  - handler de 401 registrable.
- Crear `cliente/src/api/posts.js`, `auth.js` y `users.js` con una función por endpoint.
- Crear `cliente/src/lib/normalize.js`:
  - `normalizePost`;
  - `toArray`;
  - `safeParseLinks`;
  - `getApiErrorMessage`;
  - `sanitizeHtml`.
- La migración de consumidores se completa en la Fase 4; esta fase deja la capa lista.
- Al cerrar la Fase 4, `grep` no debe encontrar `axios` fuera de `src/api`.

Aceptación:

- Capa API creada y sin errores de lint.
- Todos los endpoints nuevos usan la capa API.
- Errores normalizados.
- `links` string/objeto/null y listas vacías manejados.
- Build y lint sin errores nuevos en los archivos añadidos.
- `dompurify` añadido como dependencia directa para `sanitizeHtml`.

---

### Fase 2 — UserProvider / AuthProvider ✅ COMPLETADA

**Objetivo:** sesión validada y contexto estable.

Tareas:

- Refactorizar `cliente/src/context/authContext.jsx` a un provider de sesión.
- Estado:
  - `user`;
  - `status`: `booting | authenticated | anonymous`;
  - `error`.
- Derivar `isAuthenticated` e `isAdmin`; no duplicar estado.
- Bootstrap con `GET /api/auth/me`.
- 401/404 → anonymous; error de red → conservar caché y marcar `stale`.
- Implementar `login`, `register`, `logout`, `refreshUser`, `updateUser`.
- `useCallback` y `useMemo` para evitar re-renders.
- Persistencia segura/versionada en localStorage con try/catch.
- Eliminar `showUserEdit`.
- Temporizador de inactividad:
  - solo autenticado;
  - throttle 30 s;
  - listeners pasivos;
  - limpieza.
- `logout` sin recarga dura; los llamadores navegan.
- Crear `RequireAuth`, `RequireAdmin` y `AuthGate`.
- Login/Register con `isSubmitting` y error normalizado.

Aceptación:

- Recargar mantiene la sesión validada.
- Editar perfil no desloguea.
- Un fallo de red no borra la sesión.
- `/write` y `/edit` redirigen correctamente.
- El value del contexto no se recrea en cada render.

---

### Fase 3 — PostsProvider, caché y deduplicación ✅ COMPLETADA

**Objetivo:** una sola fuente de verdad para posts.

Tareas:

- Crear `PostsProvider` y hooks `usePosts`/`usePost`.
- Estado:
  - lista;
  - caché por id;
  - `status`, `error`, `lastFetched`;
  - mapa de peticiones en vuelo.
- `fetchPosts`/`fetchPost`:
  - deduplican;
  - usan caché fresca;
  - aceptan `force`;
  - abortan búsquedas al desmontar.
- Normalizar datos; 404 de lista → `[]`.
- Mutaciones:
  - `createPost`;
  - `updatePost`;
  - `deletePost`;
  - `toggleLike` optimista con rollback;
  - `addComment`, `deleteComment`;
  - `addReply`, `deleteReply`.
- Derivar `latestPosts`, `relatedPosts`, `postsByDate` sin mutar el estado.
- Crear `usePostSearch` con debounce 400 ms, mínimo 2 caracteres, aborto y descarte de respuestas viejas.

Aceptación:

- Dos consumidores simultáneos generan una petición.
- StrictMode no duplica la red.
- Like/comentario no disparan GET extra.
- Búsqueda no muestra resultados viejos.

---

### Fase 4 — Migración de consumidores y loading ✅ COMPLETADA

**Objetivo:** todas las pantallas usan providers y muestran estados.

Tareas por pantalla:

- **Home / Blogcards / SocialCards:** `usePosts`, skeleton, empty, error.
- **Blogs:** lista del provider, reset de paginación, loading/error/vacío.
- **Single:** `useParams` + `usePost`; sin scroll duplicado; 404/error.
- **Likes:** datos del post cacheado; optimista; sin GET extra; HTML válido; botón accesible.
- **Comment/Responses:** datos cacheados; mutaciones; sin props muertas.
- **Menu:** relacionados desde caché; excluir post actual; sin fetch.
- **Search/SearchResults:** estado local; mínimo 2; cancelación; resultados clicables.
- **Write/EditUser:** API/mutaciones, guards, `isSubmitting`, object URL con limpieza.
- **Contactus:** inputs controlados, `message` obligatorio, loading y reset real.
- **NavBar:** `useAuth`, dropdown con cierre exterior, `aria-expanded`.
- **ToastContainer:** mover al root.

Aceptación:

- Paridad visual.
- Loading/empty/error en todas las pantallas.
- Sin parpadeos ni pantallas en blanco.
- Sin peticiones duplicadas.

---

### Fase 5 — Corrección de bugs funcionales ✅ COMPLETADA

Tareas:

- Sustituir `/api/auth/user` por el provider.
- Corregir `SingleFooter` (`notifytologin`/`navigate`).
- Corregir `Comment` (`onClick={login}`).
- Normalizar `links`.
- Sanitizar HTML de Quill con DOMPurify.
- `EditUser`:
  - object URL en efecto con revocación;
  - eliminar `state` redundante;
  - `username` readOnly;
  - actualizar contexto con `response.user`.
- `Write`: módulos Quill fuera del componente; links normalizados; sin doble toast.
- Login/Register: error seguro y loading.
- Contactus: reset real, sin doble toast/error.
- Menu: copia antes de ordenar/mezclar.
- Footer: `target="_blank"`, `rel`, sin `href="#"`.
- Loading: `className`, retardo anti-flash.
- `FRONT_URL`: origen actual en desarrollo.
- Confirmación antes de eliminar posts.

Aceptación:

- Los casos reproducidos dejan de fallar.
- No quedan `no-undef`.
- No hay HTML sin sanitizar ni object URLs sin revocar.

---

### Fase 6 — Limpieza de código muerto, dependencias y SCSS ✅ COMPLETADA

Tareas:

- Eliminar imports/estados/props sin uso.
- Eliminar código comentado y `console.log`.
- Eliminar assets sin referencia.
- Eliminar dependencias sin uso.
- Declarar `react-share` directo si se mantiene Share; quitar `react-share-social`.
- SCSS:
  - `_variables.scss`, `_mixins.scss`, `_breakpoints.scss`;
  - `@use` en lugar de `@import`;
  - import global una sola vez;
  - Font Awesome en todas las rutas;
  - nesting máximo 3;
  - sin `!important` innecesario.
- Consolidar `App.css`, `index.css` y `style.scss`.

Aceptación:

- Lint sin errores reales.
- Sin archivos muertos.
- CSS global consistente.

---

### Fase 7 — Rendimiento y bundle

Tareas:

- Comprimir imágenes grandes; WebP/AVIF.
- Añadir `width`, `height`, `loading="lazy"`, `decoding="async"`.
- Precargar solo el hero.
- Mantener ReactQuill/ReactPlayer en rutas lazy.
- Importar Firebase solo al subir imagen.
- Memoizar contextos/componentes caros.
- Hoist de constantes.
- Medir bundle antes/después.

Aceptación:

- No aumenta el bundle inicial.
- Imágenes críticas razonables.
- Sin peticiones duplicadas.

---

### Fase 8 — Pruebas y validación final

Tareas:

- Configurar Vitest + RTL + MSW + jsdom.
- Scripts `test` y `test:run`.
- Playwright opcional para smoke E2E.
- Tests obligatorios:
  1. Normalización.
  2. UserProvider.
  3. PostsProvider.
  4. Guards.
  5. Search.
  6. Home/Single request budget.
  7. Comment login link.
  8. Contactus.
- QA manual completo.
- Comandos finales.

Aceptación:

- Lint, tests y build en verde.
- Presupuesto de red cumplido.
- QA manual firmado.

---

## 9. Estrategia de pruebas

### Tests unitarios/integración

| Test | Qué valida |
|---|---|
| `normalizePost` | `links` string/objeto/null; arrays; fecha |
| `toArray` | 404/lista vacía → `[]` |
| `UserProvider` bootstrap | 200/401/500; localStorage corrupto |
| `UserProvider` login/logout | usuario saneado; logout limpia aunque falle la API |
| `UserProvider` update | `response.user` actualiza contexto sin logout |
| `PostsProvider` dedupe | dos fetch concurrentes = una petición |
| `PostsProvider` cache | segunda lectura no pide |
| `PostsProvider` mutations | create/update/delete actualizan caché |
| `toggleLike` | optimista y rollback en error |
| `RequireAuth`/`RequireAdmin` | redirecciones y 403 |
| `usePostSearch` | mínimo 2, debounce, respuesta vieja ignorada |
| Home | una sola petición de posts |
| Single | una sola petición de post; sin GET extra |
| Comment | Link de login no ejecuta login |
| Contactus | reset visual y botón deshabilitado |

### Smoke E2E recomendado

1. Login.
2. Crear post.
3. Editar post.
4. Eliminar post.
5. Comentar y responder.
6. Dar like.
7. Buscar.
8. Editar perfil y verificar que sigue logueado.
9. Logout.
10. Recargar y verificar sesión.

Para Firebase en E2E, mockear `UploadImg`/`UploadUserImg` o interceptar la subida.

### QA manual

| Caso | Acción | Resultado esperado |
|---|---|---|
| Anónimo | Abrir `/write` y `/edit` | Redirección a login |
| Usuario normal | Abrir `/write` | Redirección o 403 |
| Admin | Abrir `/write` | Formulario visible |
| Sesión expirada | Borrar cookie y recargar | Pasa a anónimo sin crash |
| Red caída | Bloquear API y abrir Home | Error con reintento, no pantalla blanca |
| Base vacía | `GET /api/posts` = `[]` | Empty state, no error |
| Like doble | Clic rápido dos veces | Un solo heart, contador correcto |
| Comentario vacío | Enviar solo espacios | Botón deshabilitado; API 400 si se fuerza |
| Perfil | Guardar cambios | Datos actualizados sin logout |
| Contacto | Enviar formulario | Loading y reset; error visible si falla |
| Móvil | 360/768 px | Navegación y formularios usables |
| Teclado | Tab/Enter/Escape | Foco visible; dropdown cierra |
| Compartir | Abrir Share en local | URL local, no producción |

### Presupuesto de red

| Escenario | Límite |
|---|---|
| Home inicial | 1 × `GET /api/posts` |
| Single inicial | 1 × `GET /api/posts/:id` |
| Like | 1 × POST (o DELETE) |
| Comentario | 1 × POST + actualización local |
| Búsqueda | 1 × GET por pausa de 400 ms |
| Perfil | 1 × PUT, sin `GET /api/auth/user` |

---

## 10. Definition of Done

- [ ] No queda `axios` fuera de `src/api`.
- [ ] No queda ninguna referencia a `/api/auth/user`.
- [ ] No quedan variables indefinidas.
- [ ] `/write` y `/edit` están protegidas.
- [ ] No hay HTML sin sanitizar.
- [ ] No hay object URLs sin revocar.
- [ ] Home, Blogs, Single, Search, Write, EditUser y Contact tienen loading/error/empty.
- [ ] No hay peticiones duplicadas en Home/Single.
- [ ] Like y comentario no disparan GET extra.
- [ ] `npm run lint` pasa.
- [ ] `npm run test:run` pasa.
- [ ] `npm run build` pasa.
- [ ] Se documentan las deudas de API/seguridad.
- [ ] Se actualizó este documento si cambió el contrato.

---

## 11. Decisiones y riesgos

| Decisión | Motivo | Riesgo |
|---|---|---|
| Usar `/api/auth/me` para bootstrap | Endpoint saneado y específico | Requiere que la API esté desplegada con el cambio |
| No usar React Query/SWR | Evitar dependencia y mantener el plan pedido | El cache propio debe probarse bien |
| Sanitizar HTML con DOMPurify | El contenido de Quill es HTML | Dependencia nueva; aprobar |
| Mantener `react-share` | Ya se usa en Share | Declararlo directo y eliminar `react-share-social` |
| No tocar el esquema | No hay migraciones | Cualquier cambio de modelo requiere estrategia manual |
| Restringir escritura a admin en API | La UI ya lo hace | Puede romper autores no admin; decidir antes |
| Mantener textos en español | Consistencia del producto | Nuevos mensajes deben seguir el estilo |

### Riesgos abiertos

- `api/.env` versionado con secretos.
- Gmail falla con `534`; el contacto puede no enviar.
- Producción fuerza MySQL aunque `.env` tenga Neon PostgreSQL.
- `userById` ya no expone password, pero la base sigue seleccionando la columna; no es un problema de respuesta.
- No hay tests de API; la validación es manual/sintáctica.

---

## 12. Anexo — Checklist rápido de archivos

### Frontend a crear

- [x] `cliente/src/api/client.js`
- [x] `cliente/src/api/posts.js`
- [x] `cliente/src/api/auth.js`
- [x] `cliente/src/api/users.js`
- [x] `cliente/src/lib/normalize.js`
- [x] `cliente/src/context/UserProvider.jsx`
- [x] `cliente/src/context/userContext.js`
- [x] `cliente/src/context/PostsProvider.jsx`
- [x] `cliente/src/context/postsContext.js`
- [x] `cliente/src/hooks/usePostSearch.js`
- [x] `cliente/src/components/auth/RequireAuth.jsx`
- [x] `cliente/src/components/auth/RequireAdmin.jsx`
- [x] `cliente/src/components/auth/AuthGate.jsx`
- [x] `cliente/src/components/ui/ButtonLoader.jsx`
- [x] `cliente/src/components/ui/PostSkeleton.jsx`
- [x] `cliente/src/components/ui/CardSkeleton.jsx`
- [x] `cliente/src/components/ui/CommentsSkeleton.jsx`

### Frontend a modificar

- [x] `cliente/src/main.jsx`
- [x] `cliente/src/App.jsx`
- [x] `cliente/src/context/authContext.jsx` (reemplazado por `UserProvider` + `userContext`)
- [x] `cliente/src/pages/Home.jsx`
- [x] `cliente/src/pages/Blogs.jsx`
- [x] `cliente/src/pages/Single.jsx`
- [x] `cliente/src/pages/Write.jsx`
- [x] `cliente/src/pages/EditUser.jsx`
- [x] `cliente/src/pages/Login.jsx`
- [x] `cliente/src/pages/Register.jsx`
- [x] `cliente/src/components/BlogCards/Blogcards.jsx`
- [x] `cliente/src/components/SocialCards/SocialCards.jsx`
- [x] `cliente/src/components/Menu.jsx`
- [x] `cliente/src/components/Likes/Likes.jsx`
- [x] `cliente/src/components/Comments/Comment.jsx`
- [x] `cliente/src/components/Comments/Responses.jsx`
- [x] `cliente/src/components/SearchBar/Search.jsx`
- [x] `cliente/src/components/SearchBar/SearchResults.jsx`
- [x] `cliente/src/components/Singlepage/SingleFooter.jsx`
- [x] `cliente/src/components/NavBar.jsx`
- [x] `cliente/src/components/Footer.jsx`
- [x] `cliente/src/components/Loading/Loading.jsx`
- [x] `cliente/src/components/ContactUS/contactus.jsx`
- [x] `cliente/src/config.js`
- [ ] `cliente/.eslintrc.cjs`
- [ ] `cliente/package.json`

### API ya modificada

- [x] `api/controllers/auth.js`
- [x] `api/controllers/user.js`
- [x] `api/controllers/post.js`
- [x] `api/routes/auth.js`
- [x] `api/routes/posts.js`
- [x] `api/config.js`
- [x] `api/utils/auth.js`
- [x] `api/utils/authCookie.js`
- [x] `api/utils/sanitizeUser.js`

### API pendiente recomendada

- [ ] `api/routes/email.js` — errores y credenciales.
- [ ] `api/controllers/post.js` — validación y autorización admin.
- [ ] `api/controllers/user.js` — email único al actualizar.
- [ ] `api/index.js` — 404/error handler y verificación de email no bloqueante.
- [ ] `api/config.js` — secretos fuera del repo y dialecto de producción.