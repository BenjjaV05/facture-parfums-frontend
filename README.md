# Facture Sneakers

Tienda de zapatillas migrada a React y Vite. El escaparate, catálogo, detalle, carrito, acceso, registro, contacto, journal y paneles administrativos se renderizan desde la aplicación React de `src/`. La carpeta `pagina web obsoleta/` conserva la versión HTML anterior como referencia.

## Ejecutar

Requisitos: Node.js y npm.

```sh
npm install
npm run dev
```

Para generar la versión de producción:

```sh
npm run build
npm run preview
```

## Backend

Por defecto la app consulta `https://facture-parfums-api.onrender.com`. Para usar otra instancia, crea un archivo `.env.local` en la raíz:

```text
VITE_API_URL=https://facture-parfums-api.onrender.com
VITE_GOOGLE_CLIENT_ID=tu-client-id.apps.googleusercontent.com
```

Para habilitar **Continuar con Google**, crea también una credencial OAuth 2.0 de tipo _Cliente web_ en Google Cloud Console y autoriza el origen de tu frontend. El backend debe exponer `POST /api/auth/google` y recibir `{ "credential": "<ID_TOKEN>" }`; debe validar el ID token con Google y devolver el usuario de la aplicación.

El frontend mantiene un catálogo local de respaldo para que la interfaz se pueda revisar sin el servicio. Las operaciones de cuenta, carrito, inventario y boletas requieren un backend compatible con la API original.

## Inventario

La única fuente de disponibilidad es `tallasDisponibles`, con el formato `{ "40": 3, "41": 1 }`. El catálogo indica cuántas tallas tienen unidades; el detalle solo permite seleccionar tallas disponibles y limita la cantidad al stock de esa talla. El carrito identifica cada línea por producto y talla. No se usa un campo de stock agregado.

## Rutas de la tienda

- `/` portada
- `/marcas` selección de colecciones
- `/catalogo/nike-urban`, `/catalogo/nike-sports` y `/catalogo/jordan`
- `/producto?id=ID`, detalle y selección de talla
- `/carrito` y `/checkout`
- `/login` y `/registro`
- `/nosotros`, `/contacto` y `/blogs`
- `/admin` dashboard
- `/admin/ordenes`, `/admin/productos`, `/admin/categorias` y `/admin/usuarios`
- `/admin/reportes`, `/admin/perfil` y `/admin/tienda`

Las órdenes consultan `GET /api/boletas` y abren el detalle con `GET /api/boletas/{id}`. Los indicadores de ventas usan `GET /api/boletas/resumen`; si la lista global no está disponible, se intenta consultar el historial del usuario activo cuando su identificador es numérico. El historial de cada cliente continúa usando `GET /api/clientes/{clienteId}/boletas`. El reporte de inventario se calcula con `tallasDisponibles`.

La sesión y el carrito se conservan en `localStorage`. La autorización real debe validarse también en el backend.