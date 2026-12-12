# Pizzería

Sitio web de una pizzería artesanal: carta, promociones, carrito de pedidos que se envían por WhatsApp, reservas, reseñas, galería y panel de administración. Sitio estático (sin framework), publicado con GitHub Pages.

**En vivo:** https://luis3698.github.io/pizza/

## Qué incluye

- Pedido completo: varias pizzas con cantidades, tamaño, adicionales, domicilio por zona, nombre y dirección. El pedido se envía como mensaje de WhatsApp.
- Bloqueo de pedidos fuera del horario (zona horaria de Bogotá) y botón de repetir el último pedido.
- Carta con filtros (Favorita, Nueva, Picante, Vegetariana), búsqueda, promociones y combos.
- Reservas de mesa por WhatsApp, galería con visor, reseñas con moderación.
- Español e inglés, tema oscuro y claro, instalable como app (PWA) y con modo sin conexión.
- Imágenes AVIF/WebP responsivas, fuentes propias, CSP estricta, enlaces externos con `noopener noreferrer`.
- Panel `/admin/` con inicio de sesión real (Firebase Auth) para editar la carta, subir fotos, ordenar, marcar agotados y moderar reseñas.

## Datos de ejemplo que debes reemplazar

En `negocio.js`: dirección, correo, redes sociales, zonas y costos de domicilio, tamaños, adicionales y horarios. En `menu-local.js`: carta y promociones de muestra (con Firebase se editan desde el panel). Mientras `mapa` esté vacío en `negocio.js`, no se muestra mapa ni «Cómo llegar»; escribe la dirección real para activarlos. Las reseñas nunca son inventadas: solo aparecen las aprobadas en Firebase.

## Desarrollo

```bash
npm install
npm run build   # genera assets/app.min.js y assets/app.min.css y actualiza ?v= en los HTML
npm run serve   # servidor local
```

Edita siempre `src/` (`src/js`, `src/css`), `negocio.js` y `menu-local.js`. Los archivos de `assets/` se generan y se suben al repositorio.

## Firebase (carta editable, reseñas y panel)

Sin Firebase el sitio funciona con `menu-local.js`. Para activarlo:

1. Crea un proyecto en Firebase, activa **Firestore**, **Authentication** (correo y contraseña) y **Storage**.
2. Pega los datos web de tu proyecto en `config.js` (reemplaza los valores `TU_*`).
3. Publica las reglas del repositorio: `firebase deploy --only firestore:rules,storage` (usa `firestore.rules`, `storage.rules`, `firebase.json`).
4. Crea tu usuario en Authentication y, en Firestore, un documento en la colección `admins` cuyo **ID sea el UID de ese usuario**. Sin ese documento el panel no te deja editar.
5. Entra a `/admin/`.

**Restringe la API key** (obligatorio por seguridad): en Google Cloud Console → APIs y servicios → Credenciales → tu clave de navegador → «Restricciones de sitios web» y agrega `https://luis3698.github.io/*` (y tu dominio propio si lo tienes). Las reglas de Firestore y Storage son las que protegen los datos; la clave de Firebase no es un secreto.

## Despliegue

GitHub Pages desde la rama `main`, carpeta raíz. Tras `npm run build`, haz commit y push; en un minuto aparece publicado.

## Créditos de imágenes

Fotografías de [Unsplash](https://unsplash.com/license): Husien Bisky (portada), Aurélien Lemasson-Théobald (Margarita), Ellie. J (Hawaiana), Artem Mihailov (Cuatro quesos), Ryan Concepcion (Pollo y champiñones), Will Ma (Carnes), Laura Chouette (limonada), y en la galería Ivan Torres, Chad Montano, amirali mirhashemian, georgia z, Tetiana Shadrina y Francesca Hotchin.

## Licencia

Ver `LICENSE`.
