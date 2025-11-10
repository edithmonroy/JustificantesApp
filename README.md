# JustificantesApp (Frontend + Backend)

## Resumen
Aplicación de ejemplo para gestionar solicitudes de justificantes de ausencia.
Frontend: React (Vite)
Backend: Node.js + Express + SQLite (archivo `data.db`)
Autenticación: Registro/Login con JWT (tokens almacenados en localStorage)

## Instalación y ejecución local

### Backend
```
cd backend
npm install
# El servidor usa SQLite y creará data.db en la carpeta backend
npm start
```
El backend quedará escuchando en http://localhost:4000

Para correr pruebas de backend y generar cobertura:
```
npm test
```

### Frontend
```
cd frontend
npm install
npm run dev
```
Abre http://localhost:3000 (la app usa http://localhost:4000 por defecto).

## Flujo de uso
1. Regístrate con un usuario y contraseña.
2. Inicia sesión. El token se guarda en localStorage.
3. Envía justificantes desde el formulario (nombre, fecha, motivo).
4. Verás la lista de justificantes asociados a tu usuario.

## Integración con Code Climate
- Subir el repositorio a GitHub/GitLab.
- Crear cuenta en Code Climate y vincular el repo.
- Configurar coverage (Code Climate detecta coverage si los reportes están en formato lcov).
- Recomendado: agregar ejecución de pruebas en CI (GitHub Actions) para subir coverage automáticamente.
