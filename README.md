## 5. Documentación del sistema

### 5.1 Objetivo del sistema
Desarrollar un sistema web para gestionar un autolote, permitiendo administrar vehículos, clientes, consultas, pruebas de manejo y ventas.

### 5.2 Funcionalidades implementadas
- Registro e inicio de sesión de usuarios.
- Autenticación mediante tokens JWT.
- Gestión de vehículos.
- Gestión de clientes y consultas.
- Registro y gestión de ventas.
- Consulta de tasas de cambio de monedas.
- Conexión con base de datos MySQL.

5.3 Instalación y ejecución

Requisitos previos:

- Tener instalado Node.js y npm.
- Tener instalado MySQL.
- Tener configurado el entorno de desarrollo.

1. Clonar el repositorio:

git clone https://github.com/samuelbustillonjosue-tech/Sistema-Gestion-Autolote.git
cd Sistema-Gestion-Autolote

2. Configurar la base de datos:

- Crear la base de datos utilizando el archivo "autolotedb.sql".
- Configurar las credenciales de conexión en el archivo ".env" del backend.

3. Instalar y ejecutar el backend:

cd backend
npm install
node app.js

El servidor backend se ejecuta en "http://localhost:3000".

4. Instalar y ejecutar el frontend:

Abrir otra terminal desde la carpeta principal del proyecto y ejecutar:

cd frontend
npm install
npx ng serve

Abrir el navegador en "http://localhost:4200" para acceder al sistema.


### 5.4 API externa utilizada
Se utiliza la API externa ExchangeRate API, mediante el servicio open.er-api.com, para consultar tasas de cambio de monedas y facilitar las operaciones relacionadas con las ventas.

## 6. Informe grupal

[Ver informe grupal completo en PDF](./Informe_Grupal_Autolote%20(2).pdf)
