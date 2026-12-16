# NexoExp — Plataforma de Laboratorios Virtuales 2D y 3D

Portal educativo interactivo de **NexoExp**, sincronizado automáticamente con las carpetas de asignaturas en `Laboratorios/` y optimizado para despliegue inmediato en **Cloudflare Pages**.

## Contenido sincronizado automáticamente

- **Física (27 laboratorios)**: 19 módulos interactivos en 2D + 8 entornos inmersivos en 3D WebGL (Three.js).
- **Matemáticas (26 laboratorios)**: Aritmética (4), Álgebra (6), Geometría (3), Trigonometría (2), Cálculo (3) y Estadística (8).
- **Inglés (1 suite)**: Constructor de Actividades de Inglés v2.0 (5 motores completos, extraído automáticamente del `.zip`).
- **Lengua Castellana (1 suite)**: Constructor de Actividades de Lenguaje v2.0 (7 motores completos, extraído automáticamente del `.zip`).

## Cómo agregar nuevos laboratorios en el futuro

1. Copia el archivo `.html` (o `.zip`) dentro de `Laboratorios/2d/<Asignatura>/` o `Laboratorios/3d/<Asignatura>/`.
2. Ejecuta:
   ```bash
   npm run build
   ```
3. El script `scripts/build.mjs` detecta los nuevos módulos, extrae archivos `.zip`, limpia nombres para URLs seguras y regenera `dist/data/catalog.json` y `dist/data/catalog.js`.

## Vista previa local

```bash
npm run dev
```
Abre `http://127.0.0.1:4173` en tu navegador.

## Despliegue en Cloudflare Pages

### Opción 1 — Subida directa desde el panel de Cloudflare (sin Git)
1. Ejecuta `npm run build` (la carpeta `dist/` ya está lista).
2. Entra a **Cloudflare Dashboard → Workers & Pages → Create → Pages → Upload assets**.
3. Nombra el proyecto (por ejemplo `nexoexp`) y arrastra la carpeta **`dist/`**.

### Opción 2 — Despliegue por terminal con Wrangler
```bash
npm run deploy
```
*(La primera vez te abrirá el navegador para iniciar sesión en tu cuenta de Cloudflare).*

### Opción 3 — Despliegue automático con GitHub
1. Sube este proyecto a un repositorio en GitHub.
2. En **Cloudflare Pages → Connect to Git**, selecciona el repositorio y usa:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
