# ConectaComunidad — identidad y sistema visual

La marca aprobada es **Horizonte Andino**. Su composición horizontal contiene el isotipo circular del paisaje andino y el logotipo «ConectaComunidad · Turismo Comunitario Bolivia». No sustituirla por pictogramas de montaña genéricos.

## Archivos y uso

- Logotipo original optimizado: `public/branding/conectacomunidad.webp`.
- Isotipo recortado: `public/branding/isotipo.svg`. Se usa como favicon y referencia para vistas compactas.
- La cabecera usa el logotipo completo en escritorio y muestra solamente el extremo del isotipo en móvil.
- El administrador puede cambiar el logo publicado mediante `logo_portal`. Si no hay uno configurado, aparece Horizonte Andino.
- Las imágenes de paquetes y fotografías de destinos son independientes del logo. No sustituir fotografías faltantes con fotos ficticias.

## Paleta oficial

| Token | HEX | Uso principal |
| --- | --- | --- |
| Azul violeta | `#373768` | Identidad, navegación, botones principales, títulos destacados |
| Lavanda | `#9F7FB9` | Superficies de apoyo, gráficos secundarios y transiciones |
| Rosa | `#E06487` | Acentos, elementos activos, indicadores y jerarquías |
| Coral | `#ED7B5F` | Acción destacada de búsqueda y momentos de conversión |

Neutros complementarios claros: `#F9F8FC` (fondo), `#FFFFFF` (superficie), `#292944` (texto), `#5E5870` (texto secundario) y `#E6E1ED` (separadores).

Tema oscuro: `#17162E` (fondo), `#24233E` (superficie), `#F3EFF9` (texto) y `#514963` (separadores).

No introducir otras paletas dominantes por rol. El rol se distingue por los títulos, menús y operaciones, no por convertir el sitio en tres productos visualmente diferentes.

## Tipografía

- **Outfit** para encabezados, títulos de secciones, títulos de tarjetas y precios destacados.
- **Plus Jakarta Sans** para párrafos, formularios, navegación, botones, tablas, métricas y controles.
- **Fraunces Italic** exclusivamente para un acento expresivo en la portada turística; no para texto pequeño ni tablas.
- Logotipo: conservar el lettering aprobado de la imagen original; no reconstruirlo mediante una fuente web.

Escala de referencia: portada 52–88 px adaptable; página 30–36 px; sección 22–26 px; tarjeta 18–20 px; cuerpo 16 px; control 14–16 px; etiqueta 14 px; ayuda 12–13 px. El componente debe adaptar tamaños en pantallas pequeñas.

## Espacio y componentes

- Sistema base de espacio: 4, 8, 12, 16, 24, 32 y 48 px.
- Contenido máximo 1250 px; secciones con separación de 32–48 px.
- Inputs y botones mínimo 44 px de alto, títulos y controles con etiquetas visibles.
- Tarjetas de radio 12–16 px; estados vacíos con padding de 28–42 px, mensaje y recuperación.
- Formularios: 16–20 px entre campos; 24–32 px en paneles.
- Tablas: encabezados contrastados, números tabulares, desplazamiento horizontal en móvil.
- No usar datos de ejemplo como si fueran reales. Dashboard y footer siempre consumen APIs existentes.

## Animación

- En turismo: entrada del título, fotografía y buscador; movimiento lento del fondo mientras es visible; tarjetas reveladas gradualmente.
- En formularios y administración: transiciones discretas y funcionales, nunca competir con los datos.
- Seguir `prefers-reduced-motion` y mantener todas las acciones operables sin movimiento.

## Organización CSS

- `tokens.css`: normalización, base de componentes y utilidades.
- `theme-motion.css`: interruptor CoreUI, soporte claro/oscuro y transiciones.
- `brand-v2.css`: tokens de identidad, tipografía y componentes globales.
- `layout-identity.css`: cabecera, marca y pie de página.
- `home-experience.css`: composición y motion de la portada turística.
- `form-polish.css`: formularios y espaciado administrativo.

Evitar nuevas reglas de colores escritas dentro de vistas si el cambio corresponde a un token compartido.
