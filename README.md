# Clínica NutriVida - Frontend

Sitio web de la clínica nutricional NutriVida (Temuco), proyecto de Desarrollo Fullstack II (DSY1104) - Duoc UC.

Permite conocer los servicios y nutricionistas de la clínica, crear una cuenta, iniciar sesión y solicitar una cita en línea. Además tiene un panel de administración para gestionar usuarios, catálogo, citas y reportes.

## Documentación y video del EFT

- **Documentación del proyecto:** [Carpeta de Google Drive](https://drive.google.com/drive/folders/1BAbFh_3MAcNnAkgsEXFzbOGMmA40oRhP?usp=sharing) (ERS, manual de usuario y documento de cobertura del testing)
- **Video de presentación EFT:** se agrega aquí el enlace directo al MP4 cuando esté subido

## Enlaces

- Sitio publicado: http://54.166.115.134
- API (backend): http://54.83.1.218:3000/api
- Documentación Swagger: http://54.83.1.218:3000/api-docs
- Repositorio del backend: https://github.com/JordanaCharlotte/BackendClinica

## Integrantes

| Integrante | Módulo |
|---|---|
| Vicente Jaramillo Vidal | Citas: agendamiento, confirmación, resultado, mis citas y citas en el panel admin |
| Davis Monsálvez Vargas | Catálogo: servicios, nutricionistas, ofertas, categorías y catálogo admin |
| Jordana Vásquez Lillo | Autenticación y seguridad: registro, login con JWT y renovación del token, roles (paciente, nutricionista y admin), CRUD de usuarios y desactivación de cuentas, perfil, dashboard y reportes, contacto con mapa, despliegue en AWS y Swagger |

## Tecnologías

- React + Vite
- React Router
- Axios para consumir la API REST
- Bootstrap y hoja de estilos propia (tema.css)
- Vitest y Testing Library para pruebas unitarias
- Atomic Design (atoms, molecules, organisms, templates)

## Cómo ejecutarlo en local

1. Clonar el repositorio e instalar dependencias:
   ```
   npm install
   ```
2. Crear un archivo `.env` con la dirección de la API:
   ```
   VITE_API_URL=http://localhost:3000/api
   ```
3. Iniciar el modo desarrollo:
   ```
   npm run dev
   ```
4. Ejecutar las pruebas:
   ```
   npm run test:run
   npm run test:cov
   ```

## Despliegue en AWS

El frontend está publicado en una instancia EC2 con Nginx y una IP elástica (fija).

1. Crear `.env.production` con `VITE_API_URL=http://54.83.1.218:3000/api` (no se sube al repositorio).
2. Compilar con `npm run build`.
3. Copiar la carpeta `dist` a `/var/www/nutrivida`, que Nginx publica en el puerto 80.

## Roles

| Rol | Qué puede hacer |
|---|---|
| Paciente | Ver el catálogo, agendar y revisar sus citas, editar su perfil |
| Nutricionista | Cuenta vinculada a su profesional; la crea un administrador |
| Administrador | Panel completo: usuarios, roles, catálogo, citas, reportes y mensajes |

Por seguridad, las credenciales de prueba no se publican en el repositorio.

## Estructura

```
src/
|-- main.jsx          punto de entrada (AuthProvider y CitaProvider)
|-- App.jsx           rutas públicas, protegidas y del panel admin
|-- tema.css          estilos de NutriVida
|-- components/       atoms, molecules, organisms y templates
|-- pages/            Inicio, Catalogo, Nutricionistas, AgendarCita, Login, Registro...
|   +-- admin/        Dashboard, Usuarios, AdminCitas, CatalogoAdmin, Reportes, Mensajes, Perfil...
|-- context/          AuthContext, CitaContext, ServiciosContext
|-- services/         api.js (Axios), authService, citaService, servicioService, reporteService, contactoService...
|-- hooks/            useFormulario
+-- utils/            validaciones, reglasCita, formatoPrecio, filtrarServicios...
```

## Flujo de trabajo en GitHub

Cada integrante trabaja en su rama (jordana, vicho y davis, y para el EFT jordana-eft, vicente-eft y davis-eft) y los cambios se integran a `main` mediante Pull Requests. La rama `main` es la versión publicada en AWS.

## Pruebas

Las pruebas unitarias usan Vitest y Testing Library, con un mock de la API (axios) para no depender del servidor. Cubren componentes, formularios, validaciones y servicios.

```
npm run test:run
npm run test:cov
```
