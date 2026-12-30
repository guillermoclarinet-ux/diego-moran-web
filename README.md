# Diego Morán — El Salsero Colombiano · Sitio oficial

Sitio web oficial, bilingüe (español / inglés) y listo para producción de **Diego Morán**, cantante de salsa nacido en Barranquilla, Colombia. Incluye biografía, música, videos, galería, tienda de demostración con pagos Wompi, formulario de contrataciones con aviso por correo y todas las bases técnicas de SEO, accesibilidad y rendimiento.

> **Estado del contenido:** el sitio está completo y funcional. Los espacios de fotografía oficial, los IDs de videos, el teléfono, el correo, el número de WhatsApp y las credenciales de Wompi/Resend están preparados para completarse. Mientras falten, el diseño muestra marcadores propios (sin fotos ni textos de terceros) y la tienda funciona en modo demostración.

---

## 1. Tecnologías

| Herramienta | Uso |
| --- | --- |
| [Next.js 16](https://nextjs.org) (App Router, Turbopack) | Framework principal, SSR/SSG, Route Handlers |
| React 19 + TypeScript 5 | Interfaz y tipado estricto |
| Tailwind CSS 4 | Estilos (tema oscuro, rojo intenso y dorado) |
| [next-intl](https://next-intl.dev) 4 | Internacionalización español (por defecto) / inglés (`/en`) |
| [Zod](https://zod.dev) 4 | Validación de formularios y APIs en cliente y servidor |
| [Resend](https://resend.com) | Correo transaccional (contrataciones y pedidos) |
| [Wompi](https://wompi.co) | Web Checkout y verificación de transacciones por webhook (modo pruebas o producción) |
| `react-icons` | Iconografía (Lucide y Font Awesome) |
| `next/og` | Imagen Open Graph generada dinámicamente (`/api/og`) |

Requisitos: **Node.js 20.9 o superior** (desarrollado con Node 26) y npm.

---

## 2. Instalación y ejecución local

```bash
# 1. Instalar dependencias
npm install

# 2. Crear las variables de entorno a partir del ejemplo
#    Windows (PowerShell):  Copy-Item .env.example .env.local
#    macOS / Linux:         cp .env.example .env.local
#    Edita .env.local y completa al menos NEXT_PUBLIC_APP_URL, FORM_TOKEN_SECRET y ORDER_TOKEN_SECRET.

# 3. Desarrollo
npm run dev          # http://localhost:3000

# 4. Verificación de producción
npm run build
npm run start        # http://localhost:3000

# 5. Calidad de código
npm run lint
npm run typecheck
```

**Sin claves de Wompi ni Resend el sitio funciona igual:** la tienda usa un pago simulado (modo demostración) y, en desarrollo, los correos se registran en la consola del servidor.

> En producción (`npm run start` o Vercel) se **exigen** `FORM_TOKEN_SECRET`, `ORDER_TOKEN_SECRET` y las variables de Resend/Wompi para las funciones que las usan; si faltan, las APIs responden con errores controlados (`503 email_unavailable`, `configuration_error`, etc.) sin exponer detalles.

---

## 3. Variables de entorno

Copia `.env.example` a `.env.local`. En Vercel se configuran en **Project Settings → Environment Variables**.

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Sí | URL pública del sitio sin barra final (ej. `https://diegmoran.com`). Se usa en canonical, Open Graph, sitemap, `robots.txt` y como URL de retorno de Wompi. En local: `http://localhost:3000`. |
| `FORM_TOKEN_SECRET` | Sí | Secreto HMAC (≥16 caracteres) para el token antispam del formulario de contrataciones. |
| `ORDER_TOKEN_SECRET` | Sí | Secreto HMAC (≥16 caracteres) que firma la cookie httpOnly del pedido. |
| `RESEND_API_KEY` | Correo | API Key de Resend. |
| `RESEND_FROM_EMAIL` | Correo | Remitente verificado en Resend, ej. `Diego Morán <reservas@tudominio.com>`. |
| `BOOKING_TO_EMAIL` | Correo | Destinatario(s) de solicitudes de contratación, separados por coma. |
| `ORDER_TO_EMAIL` | Correo | Destinatario(s) de pedidos de la tienda. Si se omite, usa `BOOKING_TO_EMAIL`. |
| `WOMPI_PUBLIC_KEY` | Pagos | Llave pública `pub_test_...` o `pub_prod_...`. |
| `WOMPI_PRIVATE_KEY` | Pagos | Llave privada `prv_test_...` o `prv_prod_...` (consulta de transacciones). |
| `WOMPI_INTEGRITY_SECRET` | Pagos | Secreto de integridad del comercio (firma del Web Checkout). |
| `WOMPI_EVENTS_SECRET` | Pagos | Secreto de eventos (verificación del checksum del webhook). |

Genera secretos largos con:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Reglas de Wompi:**
- Las llaves públicas y privadas deben pertenecer al mismo entorno (`test` o `prod`). Si no coinciden, el sitio registra el error y vuelve automáticamente al modo demostración.
- El entorno de consulta se deduce del prefijo de las llaves: `*_test_*` → `https://sandbox.wompi.co/v1`, `*_prod_*` → `https://production.wompi.co/v1`.
- Si falta alguna de `WOMPI_PUBLIC_KEY`, `WOMPI_PRIVATE_KEY` o `WOMPI_INTEGRITY_SECRET`, la tienda usa el **modo demostración**.

---

## 4. Estructura del proyecto

```text
messages/
  es.json, en.json            Todos los textos traducidos (editable sin tocar componentes)
public/images/                (crear) Fotos oficiales del artista y productos
src/
  app/
    [locale]/
      layout.tsx              Fuentes, providers, Header, Footer, botón WhatsApp
      page.tsx                Inicio: hero, biografía, repertorio, lanzamientos, videos, galería, CTA
      biografia/page.tsx      Biografía, línea de tiempo y repertorio
      musica/page.tsx         Spotify embebido, plataformas, lanzamientos, videos disponibles y repertorio
      videos/page.tsx         Videos con carga diferida (fachada YouTube)
      galeria/page.tsx        Galería de fotos oficiales
      contacto/page.tsx       Datos de contacto y formulario de contrataciones
      privacidad/page.tsx     Política de privacidad (Ley 1581 de 2012)
      tienda/
        page.tsx              Catálogo con filtros por categoría
        [slug]/page.tsx       Detalle de producto
        carrito/page.tsx      Carrito
        checkout/page.tsx     Checkout (datos + resumen)
        demo/[reference]/page.tsx         Pago simulado (modo demostración)
        confirmacion/[reference]/page.tsx Confirmación y estado del pedido
      not-found.tsx, [...rest]/page.tsx 404 traducida
    api/
      form-token/route.ts     Token antispam firmado
      leads/route.ts          Recepción y envío de solicitudes de contratación
      checkout/route.ts       Creación del pedido y URL de pago
      demo/complete/route.ts  Resolución del pago simulado
      webhooks/wompi/route.ts Webhook de Wompi (firma + consulta + correos)
      og/route.tsx            Imagen Open Graph 1200×630
    sitemap.ts, robots.ts, globals.css, icon.svg
  components/                 Layout, UI, música, videos, galería, formularios y tienda
  data/
    site.ts                   Contacto, redes, espacio para fotos oficiales
    artist.ts                 Repertorio, línea de tiempo y lanzamientos
    videos.ts                 Videos (IDs de YouTube)
    gallery.ts                Galería (rutas de fotos)
    products.ts               Catálogo de ejemplo (precios COP, textos, tonos)
  i18n/                       Configuración next-intl, navegación y proxy de idioma
  lib/
    cart-store.ts             Carrito persistente en localStorage (store externo)
    pricing.ts                Única fuente de verdad de precios, envío y totales
    orders.ts                 Pedido, cookie firmada y almacén en memoria
    wompi.ts                  Firma de integridad, URL de checkout, consulta y checksum
    mail.ts / order-mail.ts   Plantillas HTML/texto y envío con Resend
    order-notifications.ts    Envío idempotente de correos de pedidos aprobados
    validation.ts, store-validation.ts, rate-limit.ts, request.ts, seo.ts, form-token.ts
  proxy.ts                    Resolución de idioma y memoria de la elección (cookie dm-locale)
```

---

## 5. Cómo editar el contenido

Todo el contenido vive en archivos de datos y en los JSON de mensajes:

| Qué quieres cambiar | Dónde |
| --- | --- |
| Teléfono, correo, número de WhatsApp, redes sociales | `src/data/site.ts` → `contact` y `socials`. Teléfono: `+57 300 656 8780`; WhatsApp (solo dígitos): `573006568780`; correo: `diegomoranorquesta@gmail.com`. |
| Fotos oficiales (hero, biografía, contacto, banner) | Guarda las imágenes en `public/images/` y escribe la ruta en `src/data/site.ts` → `media` (ej. `/images/diego-moran-hero.jpg`). Si es `null` o la imagen falla, se muestra el marcador de diseño propio. |
| Tienda en construcción | `src/data/site.ts` → `storeConfig.underConstruction`. Con `true`, todas las rutas de `/tienda` muestran el aviso “Tienda en construcción” sin borrar el catálogo, el carrito ni el pago. Cambia a `false` para publicarla. |
| Repertorio, línea de tiempo y lanzamientos | `src/data/artist.ts` (las portadas se guardan en `public/images/releases/`). |
| Canción del vinilo del hero (título, artista, audio y volumen) | `src/data/site.ts` → `entrySong`. Suena en el marco de la foto principal del inicio (`src/components/music/HeroVinylPlayer.tsx`): por defecto, la vista previa de 30 s de Spotify de «La Murga - Live» en bucle; para la canción completa, guarda el MP3 en `public/audio/` y escribe la ruta en `entrySong.audioFile` (ej. `/audio/la-murga-live.mp3`). |
| Videos de YouTube | `src/data/videos.ts` → `youtubeId` (11 caracteres). Los que tienen ID se muestran en **Música** (`/musica`), en **Videos** (`/videos`) y tienen prioridad en la sección “En video” del inicio; los que están vacíos se muestran como tarjeta “Muy pronto” en `/videos`. |
| Galería | `src/data/gallery.ts` → `image` (ruta en `public/images/`). |
| Productos, precios y descripciones | `src/data/products.ts` (precios en pesos colombianos, sin centavos). |
| Textos de cualquier sección (ES/EN) | `messages/es.json` y `messages/en.json` (mismas claves en ambos). |
| Créditos obligatorios del pie | `messages/es.json` y `messages/en.json` → `footer.rights` y `footer.credit`. No los modifiques. |

### Fotos oficiales

1. Crea la carpeta `public/images/`.
2. Copia allí las fotos oficiales (JPG/WebP optimizados; se recomienda 1600 px de ancho para hero y 1200×1500 px para retratos).
3. Actualiza las rutas en `src/data/site.ts` (fotos del artista), `src/data/gallery.ts` (galería) y, si aplica, `coverImage` en `src/data/artist.ts` y `image` en `src/data/products.ts`.

### Canción y vinilo del hero

- `HeroVinylPlayer` (`src/components/music/HeroVinylPlayer.tsx`) se renderiza en el hero del inicio. Al abrir el inicio intenta reproducir «La Murga - Live» de Diego Morán, en bucle y con volumen inicial `0.6` (`entrySong.volume`). Mientras suena, el disco de vinilo del marcador **Espacio reservado para fotografía oficial** gira y se detiene al pausar; el giro se conserva incluso si el sistema tiene activado `prefers-reduced-motion` (es parte esencial de la experiencia solicitada).
- Los navegadores bloquean el audio automático con sonido hasta que la persona interactúa con la página. Si lo bloquean, el vinilo queda quieto y aparece el botón dorado **Activar música** arriba a la derecha del marco; pulsar ese botón o el propio vinilo inicia la canción y el giro. Al reproducir, el botón cambia a **Pausar música**.
- Si la persona pausa, la música no se vuelve a reproducir automáticamente durante esa sesión (`sessionStorage`, clave `dm-music-off`). El reproductor vive solo en el hero: al salir del inicio la música se detiene y al volver se intenta reproducir de nuevo.
- Por defecto se usa la vista previa de 30 s de Spotify (`previewUrl`, permitida en la CSP vía `media-src https://*.scdn.co`). Para sonar la canción completa con archivo propio, copia el MP3 a `public/audio/` y define `entrySong.audioFile`; si `audioFile` está presente, tiene prioridad sobre la vista previa.
- Si más adelante agregas la foto oficial del hero, el marcador con el vinilo se reemplaza por la foto y la música sigue disponible mediante el botón superior del marco.

### Videos de YouTube

En `src/data/videos.ts`, escribe el ID del video (la parte que va después de `watch?v=` o `youtu.be/`). El reproductor usa el dominio `youtube-nocookie.com` y solo se carga cuando la persona hace clic en “Reproducir” (fachada con carga diferida).

- Los videos con `youtubeId` válido se muestran en la sección **En video** de la página **Música** (`/musica`), en la página **Videos** (`/videos`) y tienen prioridad en la sección “En video” del inicio.
- Los que aún no tienen ID se muestran como tarjeta **Muy pronto** en `/videos` y no aparecen en `/musica` hasta completarlos.
- Actualmente están cargados **La Murga** (`lxdg55ja5Tg`) y **La Rebelión** (`UqXZbdu35Vw`). Faltan: Lloro, Bésame, Sobredosis y Pal' Bailador.
- Las miniaturas de los videos se guardan en `public/images/videos/` y se enlazan en `src/data/videos.ts` → `thumbnail` (ej. `/images/videos/la-murga.jpg`).
- Para agregar los demás, pega el ID en el campo `youtubeId` de cada video en `src/data/videos.ts`.

### Marca y diseño

Colores, tipografías y clases de botones están en `src/app/globals.css` (tema Tailwind 4 con `ink`, `coal`, `gold`, `red`, `wine`, `cream`, `sand`).

---

## 6. Idioma (ES / EN)

- Español en `/` (por defecto) e inglés en `/en` (`next-intl`, `localePrefix: 'as-needed'`).
- El botón visible **ES / EN** del encabezado cambia el idioma de toda la página, guarda la preferencia en la cookie `dm-locale` (1 año) y la aplicación redirige las rutas sin prefijo a `/en/...` si la preferencia guardada es inglés.
- Para traducir un texto nuevo, agrégalo en ambos JSON (`messages/es.json` y `messages/en.json`) y úsalo con `useTranslations` / `getTranslations`.

---

## 7. Formulario de contrataciones

- Campos: nombre, empresa, teléfono, correo, tipo de evento, fecha, ciudad, país, presupuesto (opcional), mensaje y aceptación de la política de tratamiento de datos (Ley 1581 de 2012).
- Validación con Zod en cliente y servidor (`src/lib/validation.ts`).
- Medidas antispam:
  1. **Token firmado con tiempo**: `/api/form-token` emite un HMAC con marca de tiempo; `/api/leads` rechaza envíos demasiado rápidos (< 2,5 s) o caducados (> 12 h). El cliente renueva el token y reintenta una vez si expiró.
  2. **Honeypot** oculto (`website`): si viene diligenciado, el servidor responde `ok` sin enviar nada.
  3. **Límite de tasa** por IP (5 envíos / 10 minutos) con respuesta `429` y `Retry-After`.
  4. **Mismo origen** y límite de tamaño del cuerpo.
- Al recibir una solicitud válida se envían dos correos con Resend: aviso al equipo (`BOOKING_TO_EMAIL`, con `replyTo` al cliente) y confirmación al cliente en su idioma.

---

## 8. Tienda, carrito y pagos con Wompi

### 8.1 Catálogo de ejemplo

`src/data/products.ts` contiene **6 productos de ejemplo** claramente marcados (“Producto de ejemplo”): camisetas, gorras, un CD y un álbum digital, con precios en COP. No son productos oficiales: sustitúyelos por el catálogo real cuando exista.

- **Precios:** única fuente de verdad en `src/data/products.ts`. El servidor recalcula siempre subtotal, envío y total con `priceCart()` (`src/lib/pricing.ts`); el navegador nunca envía precios.
- **Envío:** tarifa plana de `$12.000 COP` para pedidos con al menos un producto físico y subtotal inferior a `$150.000 COP`; gratis desde ese monto. Los productos digitales no generan envío.
- **Cantidades:** máximo 10 unidades por producto.

### 8.2 Flujo de compra

1. **Carrito** (`/tienda/carrito`): persistente en `localStorage` (`dm-cart-v1`) mediante un store externo (`useSyncExternalStore`), sincronizado entre pestañas.
2. **Checkout** (`/tienda/checkout`): datos de contacto; dirección solo si hay productos físicos. Envía `POST /api/checkout` con `{ locale, items, customer, consent }`.
3. **`/api/checkout`**:
   - Verifica origen, tamaño, límite de tasa (12 / 10 min) y valida con Zod.
   - Recalcula precios con `priceCart()` y exige dirección cuando hay productos físicos.
   - Genera una referencia `DM-<base36>-<hex>`, arma el pedido y lo firma en una cookie **httpOnly** (`dm_order_token`, SameSite=Lax, Secure en producción, 24 h) usando `ORDER_TOKEN_SECRET`.
   - **Con Wompi configurado:** construye la URL del Web Checkout con `public-key`, `currency=COP`, `amount-in-cents` (total COP × 100), `reference`, `signature:integrity = SHA256(referencia + montoEnCentavos + moneda + secretoDeIntegridad)`, `redirect-url` (a la confirmación) y datos del cliente. Devuelve esa URL y el navegador es redirigido allí.
   - **Sin Wompi configurado:** devuelve la ruta `/tienda/demo/<referencia>` (pago simulado).
4. **Pago simulado** (`/tienda/demo/[reference]`): solo existe en modo demostración. Permite “Simular pago aprobado” o “Simular pago rechazado” (`POST /api/demo/complete`), actualiza el pedido, dispara los correos si se aprueba y redirige a la confirmación.
5. **Confirmación** (`/tienda/confirmacion/[reference]`):
   - Recupera los detalles del pedido desde la cookie firmada y/o el almacén del servidor.
   - En modo Wompi consulta la transacción en la API (`GET /transactions/{id}`) usando el `id` que Wompi agrega a la URL de retorno (o el ID guardado) y muestra el estado real: `APPROVED`, `DECLINED`, `PENDING`, `VOIDED`, `ERROR` o “por verificar”. Si el estado es aprobado, envía los correos una sola vez y vacía el carrito en el navegador.
   - En modo demostración muestra el resultado simulado.
6. **Webhook** (`POST /api/webhooks/wompi`):
   - Verifica el checksum del evento: `SHA256(valores de signature.properties en orden + timestamp + WOMPI_EVENTS_SECRET)`; si no coincide responde `401`.
   - No confía en el cuerpo: consulta la transacción en la API de Wompi (`502` si la consulta falla para que Wompi reintente).
   - Comprueba que referencia, moneda (`COP`) y monto (`total × 100`) coincidan con el pedido; actualiza el estado y, si queda `APPROVED`, envía los correos (idempotente).

### 8.3 Configurar Wompi (modo pruebas)

1. Crea una cuenta de comercio en [Wompi](https://comercios.wompi.co) y entra al **modo pruebas / sandbox**.
2. Copia en `.env.local` (y en Vercel) las llaves `pub_test_...`, `prv_test_...`, el **secreto de integridad** y el **secreto de eventos**.
3. Para probar el webhook en local necesitas una URL pública (por ejemplo, un túnel como ngrok o Cloudflare Tunnel) y registrar en la consola de Wompi la URL `https://TU-DOMINIO/api/webhooks/wompi` para el evento **`transaction.updated`** en modo pruebas.
4. En producción repite el proceso con las llaves `pub_prod_...`, `prv_prod_...` y sus secretos, y registra la URL del webhook con el dominio final.
5. Realiza una compra de prueba siguiendo las tarjetas/medios de prueba que indique la documentación vigente de Wompi.
6. Cuando termines las pruebas, reemplaza las llaves de pruebas por las de producción en Vercel y vuelve a desplegar.

> El monto se envía a Wompi en **centavos** (`total COP × 100`), como exige su API. Las referencias se generan en el servidor (`DM-...`).

### 8.4 Almacenamiento de pedidos y limitación en serverless

El proyecto **no usa base de datos**. Los pedidos se guardan en un almacén en memoria por instancia (`src/lib/orders.ts`) y los detalles del comprador viajan en una cookie httpOnly firmada con HMAC.

- En un servidor Node persistente (VM, contenedor, `next start`) el flujo completo funciona de forma fiable.
- En un despliegue serverless con varias instancias (como Vercel), cada invocación puede tener su propia memoria. Por eso:
  - La **confirmación** siempre puede reconstruir el pedido desde la cookie firmada, consultar la transacción en Wompi y disparar los correos (con posible reenvío si la persona recarga esa página en otra instancia; el envío es idempotente dentro de una misma instancia).
  - El **webhook** verifica la firma y la transacción aunque no encuentre el pedido en memoria (responde `200` con `tracked:false`); para que el webhook envíe correos o actualice estados en serverless, conecta un almacén persistente (por ejemplo Vercel KV/Upstash Redis, una base de datos o Vercel Blob) implementando las funciones `saveOrder`, `getOrder`, `updateOrder`, `claimOrderNotification` y `releaseOrderNotification` de `src/lib/orders.ts`. El resto del código no cambia.
- Los pedidos en memoria expiran a las 24 horas (igual que la cookie).

### 8.5 Correos de la tienda

- Pedido aprobado (modo Wompi o simulación aprobada): aviso interno a `ORDER_TO_EMAIL` (o `BOOKING_TO_EMAIL`) y confirmación al cliente en su idioma, con productos, totales, referencia y estado.
- Sin `RESEND_API_KEY`, `RESEND_FROM_EMAIL` o destinatarios: en desarrollo se registra un resumen en consola; en producción no se envían y se registra el error.

---

## 9. Resend (correo)

1. Crea una cuenta en [Resend](https://resend.com) y una API Key (`RESEND_API_KEY`).
2. Verifica tu dominio en Resend → **Domains** (agrega los registros DNS que indique) y usa un remitente de ese dominio en `RESEND_FROM_EMAIL`.
3. Define `BOOKING_TO_EMAIL` (contrataciones) y, opcionalmente, `ORDER_TO_EMAIL` (tienda).
4. En desarrollo, sin estas variables, los envíos se simulan en la consola del servidor.

---

## 10. Despliegue en Vercel

1. Sube el proyecto a un repositorio de GitHub/GitLab/Bitbucket (o importa la carpeta desde Vercel).
2. En [Vercel](https://vercel.com): **Add New → Project** → importa el repositorio. Vercel detecta Next.js automáticamente (Build Command `next build`, sin configuración extra).
3. En **Settings → Environment Variables**, agrega todas las variables de `.env.example` para Production (y Preview si lo deseas):
   - `NEXT_PUBLIC_APP_URL` con el dominio final (ej. `https://diegomoran.com`). Configúralo **antes** del primer build de producción para que canonical, sitemap y `robots.txt` usen el dominio correcto.
   - `FORM_TOKEN_SECRET`, `ORDER_TOKEN_SECRET`.
   - `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `BOOKING_TO_EMAIL`, `ORDER_TO_EMAIL`.
   - `WOMPI_PUBLIC_KEY`, `WOMPI_PRIVATE_KEY`, `WOMPI_INTEGRITY_SECRET`, `WOMPI_EVENTS_SECRET`.
4. **Deploy**. Cuando el dominio esté activo:
   - Conecta el dominio personalizado en **Settings → Domains**.
   - Registra el webhook de Wompi apuntando a `https://TU-DOMINIO/api/webhooks/wompi` (evento `transaction.updated`) con el secreto de eventos correspondiente al entorno.
   - Verifica el dominio en Resend si aún no lo hiciste.
5. Cada `git push` a la rama principal crea un nuevo despliegue de producción.

**Comprobaciones posteriores al despliegue:** abre `/robots.txt` y `/sitemap.xml`; envía una solicitud de prueba en `/contacto`; haz una compra de prueba en `/tienda` (con llaves de pruebas de Wompi) y confirma el estado en `/tienda/confirmacion/...` y los correos recibidos.

---

## 11. SEO, rendimiento y accesibilidad

- **Metadatos por idioma:** título, descripción, canonical y `hreflang` (`es`, `en`, `x-default`) en cada página mediante `buildPageMetadata` (`src/lib/seo.ts`).
- **Open Graph y Twitter Card:** imagen 1200×630 generada al vuelo en `/api/og?locale=...&title=...`.
- **Sitemap y robots:** `src/app/sitemap.ts` (páginas estáticas + fichas de producto, con alternates por idioma) y `src/app/robots.ts` (excluye APIs y pantallas de flujo).
- **Datos estructurados:** JSON-LD `MusicGroup` en el inicio (`src/components/seo/ArtistJsonLd.tsx`) con álbumes y perfiles oficiales (`sameAs`), y JSON-LD `Product` en cada ficha de la tienda (`src/components/seo/ProductJsonLd.tsx`).
- **Rendimiento:** páginas estáticas siempre que es posible, fuentes con `next/font`, imágenes con `next/image`, videos con fachada de carga diferida (YouTube solo se carga al pulsar reproducir), Spotify embebido con `loading="lazy"`.
- **Música del hero:** `<audio>` nativo en `HeroVinylPlayer` (vista previa de Spotify en bucle o archivo propio en `public/audio/`), con intento de reproducción automática. El vinilo del marcador gira mientras suena y se detiene al pausar; si el navegador bloquea el autoplay aparecen el botón accesible “Activar música” y el propio vinilo clicable.
- **Accesibilidad:** HTML semántico, enlace “Saltar al contenido”, foco visible, etiquetas y `aria-*` en formularios y controles, menú móvil con cierre por Escape y bloqueo de scroll, contraste alto (texto claro sobre fondos oscuros), respeto a `prefers-reduced-motion` (salvo el giro del vinilo del hero, esencial para la experiencia solicitada), textos alternativos.
- **Seguridad:** cabeceras `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` y `Cross-Origin-Opener-Policy` en `next.config.ts`; `poweredByHeader: false`.

---

## 12. Privacidad y datos personales

- La página `/privacidad` describe el tratamiento de datos conforme a la **Ley 1581 de 2012** de Colombia y usa el correo de contacto `diegomoranorquesta@gmail.com` (definido en `src/data/site.ts` y en `messages/es.json` / `messages/en.json`, sección `privacy`). Ajusta el texto si cambia el responsable o los encargados.
- Los formularios exigen autorización expresa antes de enviarse.
- Los reproductores de terceros (Spotify, YouTube) solo se cargan bajo interacción o con carga diferida.

---

## 13. Solución de problemas

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| La tienda muestra “Modo demostración” aunque configuré Wompi | Faltan variables o las llaves mezclan entornos (`pub_test_` con `prv_prod_`) | Revisa `.env.local`/Vercel y los logs del servidor (`[wompi] ...`). |
| `503 email_unavailable` al enviar el formulario | Producción sin `RESEND_API_KEY`, `RESEND_FROM_EMAIL` o destinatarios | Configura Resend y las variables de correo. |
| El webhook responde `401` | Checksum inválido | Verifica que `WOMPI_EVENTS_SECRET` sea el secreto de eventos del mismo entorno que las llaves. |
| El webhook responde `502` | No se pudo consultar la transacción en la API de Wompi | Revisa `WOMPI_PRIVATE_KEY` y la conectividad; Wompi reintentará. |
| La confirmación dice “Por verificar” | No se pudo consultar la transacción (red, llaves o entorno distinto al que creó el pedido) | Revisa las llaves del entorno actual; el webhook corregirá el estado cuando notifique. |
| Sitemap o canonical con `localhost` | `NEXT_PUBLIC_APP_URL` no estaba definida al compilar | Define la variable y vuelve a desplegar. |
| “Cookie del pedido inválida” tras cambiar `ORDER_TOKEN_SECRET` | La cookie se firmó con el secreto anterior | Es lo esperado por seguridad; inicia una compra nueva. |
| Las fotos no aparecen | La ruta en `src/data/*.ts` no existe en `public/` | Verifica la ruta exacta (ej. `/images/hero.jpg`); si falla, se muestra el marcador de diseño. |
| La música no suena al abrir el inicio | El navegador bloquea el autoplay de audio con sonido hasta que la persona interactúa | Pulsa el botón dorado **Activar música** arriba a la derecha del marco de la foto principal (o toca el vinilo). Si no aparece o hay error de carga, revisa `previewUrl` / `audioFile` en `entrySong`; la vista previa de Spotify puede caducar: copia una nueva URL `https://p.scdn.co/mp3-preview/...` desde `https://open.spotify.com/embed/track/3L8ofLk2k4gF5zl28UyuaE` o usa un MP3 propio en `public/audio/`. |

---

## 14. Checklist de lanzamiento (datos pendientes)

- [ ] Fotos oficiales del artista (hero, biografía, contacto y galería) en `public/images/` y referenciadas en `site.ts`, `gallery.ts` y, si aportan, portadas de lanzamientos y fotos de productos.
- [ ] IDs de YouTube en `src/data/videos.ts` (La Murga y La Rebelión ya tienen ID; faltan Lloro, Bésame, Sobredosis y Pal' Bailador).
- [ ] (Opcional) MP3 oficial completo de la canción del vinilo del hero en `public/audio/` y su ruta en `src/data/site.ts` → `entrySong.audioFile`; mientras tanto suena la vista previa de 30 s de Spotify en bucle.
- [x] Teléfono real (`+57 300 656 8780`) y número de WhatsApp (`573006568780`) en `src/data/site.ts`.
- [x] Correo real (`diegomoranorquesta@gmail.com`) en `src/data/site.ts` y en la política de privacidad (`messages/es.json` y `messages/en.json`).
- [ ] Catálogo real y precios definitivos de productos (o decisión de ocultar/retirar la tienda de demostración).
- [ ] Variables de Resend y verificación del dominio remitente.
- [ ] Llaves de Wompi (pruebas y luego producción), secretos de integridad y eventos, y URL del webhook registrada.
- [ ] Dominio final en `NEXT_PUBLIC_APP_URL` y conectado en Vercel.
- [ ] Si se despliega en serverless y se quiere que el webhook envíe correos/actualice pedidos: conectar almacén persistente en `src/lib/orders.ts`.
- [ ] Revisión legal de la política de privacidad y de la información de la tienda.

---

## 15. Créditos

© 2026 Diego Morán, El Salsero Colombiano. Todos los derechos reservados.  
Página creada por We Are Ibanez SAS.
