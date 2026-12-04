# SOURCES · Propuesta Hacienda Los Volcanes (demo no oficial)

Documento interno de procedencia. Lista cada dato real visible en `index.html` y de dónde sale.

## Datos reales

| Dato | Dónde aparece | Fuente |
|---|---|---|
| Restaurante Hacienda Los Volcanes, S.A. (en textos: "Hacienda Los Volcanes") | Título, header, hero, pie | Directorio de la Cámara de Comercio de Guatemala: https://directorio.ccg.gt/Miembro?id=2576 |
| Categorías Restaurante y Hotel | Subtítulo del hero, servicios | Directorio CCG (categoría / productos): https://directorio.ccg.gt/Miembro?id=2576 |
| Banquetes y eventos | Tercera tarjeta de servicios, botón "Cotiza tu evento" | Respuesta automática del propio negocio por WhatsApp: mensaje de bienvenida de su área de banquetes |
| Calzada Mateo Flores 4-50, zona 3, Condominio Villa del Bosque #6, Mixco, Guatemala | Ubicación, pie | Directorio CCG. En la página se indica: "Dirección según su registro en la Cámara de Comercio de Guatemala; confirma por WhatsApp antes de visitarnos." |
| +502 5201-0936 (tel: y wa.me/50252010936) | Header, hero, servicios, ubicación, contacto, pie, botón flotante | Directorio CCG |
| haciendalosvolcanes@hotmail.com | Contacto, pie | Directorio CCG |
| Mapa y "Cómo llegar" | Ubicación | Búsqueda de Google Maps construida con la dirección anterior (no se verificó el punto exacto) |

Mensajes prefijados de WhatsApp (redacción propia): "Hola, quisiera información sobre Hacienda Los Volcanes" y "Hola, quisiera cotizar un evento en Hacienda Los Volcanes".

## Redacción de la muestra (no son hechos del negocio)

- Titular de servicios, textos de las tres tarjetas, "Así podría verse tu galería".
- Leyendas del anillo 360° ("Restaurante", "Banquetes", "Hotel", "Jardín", "Celebraciones", "Tu mesa"): describen la ilustración de cada panel, no afirman instalaciones del negocio.
- Frase de la banda: "Una mesa, un descanso y una celebración, en un solo lugar." Es redacción neutra de la demo; no se atribuye al negocio.
- "Escríbenos y lo organizamos juntos" y "Dónde encontrarnos".

## Omitido a propósito (no hay fuente confirmada)

Menú, platos, precios, horario, reseñas, calificaciones, cifras, años, capacidad, habitaciones, amenidades, vistas, redes sociales y nombres de personas. No se usaron fotos reales ni de stock (ver "Ilustraciones").

No se usó como fuente la carpeta `raw-hotel-sacatepequez-NO-USAR` ni hotelhaciendalosvolcanes.com (otro negocio).

## Identidad visual

- **El monograma "HV" en sello circular no es un logo oficial.** No se encontró logo público confirmado. Está hecho con los glifos de Cormorant Garamond (convertidos a trazos) para la demo: `assets/img/favicon.svg` y `assets/img/apple-touch-icon.png`, generados con `hacienda-los-volcanes-src/make_icons.py`.
- El icono de WhatsApp y las flechas del anillo son trazos propios, no logos oficiales.
- Paleta y tipografías (Cormorant Garamond, Mulish): propuesta de la demo.

## Ilustraciones

Todas las imágenes de `assets/img/ilustraciones/` (hero-volcanes, hero-volcanes-movil, comedor, banquete, habitacion, jardin, celebracion, mesa, y sus versiones `-480`) fueron **generadas con IA para esta muestra. No son fotos del negocio** ni representan sus instalaciones, vistas o servicios reales. Así se indica en la página: franja superior ("Ilustraciones de ejemplo"), nota junto a la galería y en el pie ("Ilustraciones de muestra, no son fotos del lugar"), y cada `alt` empieza con "Ilustración:". Los originales están en `hacienda-los-volcanes-src/ilustraciones-originales/`.
