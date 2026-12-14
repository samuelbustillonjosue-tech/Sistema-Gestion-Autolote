# Sistema de gestión de autolote

## Requisitos

- Node.js y npm.
- MySQL Server.

## Preparar la base de datos

1. Crea una base de datos llamada `autolotedb` en MySQL.
2. Importa el archivo `autolotedb.sql` de la carpeta raíz del repositorio en esa base de datos. Puedes hacerlo con MySQL Workbench o con el cliente de MySQL.
3. Ten a mano el usuario y la contraseña de MySQL para configurar el backend.

## Instalar y ejecutar el backend

Abre una terminal en la carpeta raíz del repositorio e instala las dependencias:

```powershell
cd backend
npm install
```

Crea un archivo `backend/.env` con los datos de conexión a MySQL y una clave secreta para firmar los tokens:

```dotenv
DB_HOST=localhost
DB_USER=tu_usuario_mysql
DB_PASSWORD=tu_contrasena_mysql
DB_NAME=autolotedb
SECRET_KEY=una_clave_secreta_larga_y_aleatoria
```

Inicia el servidor desde la carpeta `backend`:

```powershell
node app.js
```

El backend escucha en `http://localhost:3000`. Mantén esta terminal abierta mientras uses la aplicación.

## Instalar y ejecutar el frontend

Abre otra terminal en la carpeta raíz del repositorio e instala las dependencias:

```powershell
cd frontend
npm install
```

Inicia el servidor de desarrollo:

```powershell
npm start
```

Abre `http://localhost:4200` en el navegador. El frontend se conecta al backend en `http://localhost:3000/api`; ambos servidores deben estar en ejecución.

## Funcionalidad

Después de iniciar sesión, la aplicación abre `/menu`. Desde allí se puede acceder a `/clientes` para crear, editar, listar y eliminar clientes, consultar el historial de consultas y pruebas de manejo, y registrar consultas y solicitudes de pruebas de manejo. Para estas últimas operaciones, utiliza un ID de vehículo existente en la base de datos. Las opciones de vehículos y ventas son marcadores de posición.

## Compilar y probar

Desde la carpeta `frontend`:

```powershell
npm run build
npm test
```
