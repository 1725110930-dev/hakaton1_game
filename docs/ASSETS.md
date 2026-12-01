# Inventario y composición

Coloca los archivos en `public/assets/` según la tabla. Usa PNG con transparencia donde proceda. Las dimensiones son guías en píxeles lógicos, no restricciones para tus archivos.

| Carpeta relativa | Archivos | Tamaño recomendado |
| --- | --- | --- |
| `backgrounds/` | `court.png` | 640 × 360 |
| `sprites/characters/` | `man_dark.png`, `man_light.png`, `woman_dark.png`, `woman_light.png` (opcional) | 82 × 116 |
| `sprites/objects/` | `desk.png` | Caja de 600 × 240 en primer plano; la parte inferior queda fuera del lienzo |
| `sprites/objects/` | `gavel.png` | 75 × 43 |
| `sprites/objects/` | `gavel_base.png` | 54 × 16 |
| `sprites/objects/` | `book_closed.png` | 75 × 38 |
| `sprites/objects/` | `book_open.png` | 518 × 298 |
| `sprites/objects/` | `letter_closed.png` | 66 × 35 |
| `sprites/ui/` | `card_square.png` | Cuadrada; se centra en el panel de sentencia de 320 × 360 |
| `sprites/ui/` | `card_rectangle.png` | Rectangular; se centra en el expediente de 640 × 120 |
| `sprites/ui/` | `bubble_center.png`, `bubble_left.png`, `bubble_right.png` | 460 × 245; la central está reservada |

El inventario de alias está en `src/data/assets.json`. `AssetManager` resuelve la base de Vite, usa `Assets.load` y aplica `nearest`; si el PNG falta o falla al decodificar, dibuja una figura con su nombre mediante `Graphics` y `Text`. No se generan ni se descargan imágenes externas. El navegador puede mostrar solicitudes 404 para los PNG opcionales ausentes.

Las rutas de la tabla tienen prioridad. El manifiesto acepta también la organización de los PNG incorporados: `sprites/backgrounds/court.png` y, en `sprites/characters/`, la carta, las tres viñetas, `card_square.png` y `bubble_rectangle.png` (alias `card_rectangle`). No es necesario mover ni renombrar esos archivos. Para sprites con esquinas blancas opacas, se recorta en memoria sólo el blanco casi neutro conectado al borde; se conserva el PNG original y no se aplica este recorte al fondo del tribunal.

## Ajustar la composición

Edita `layout` en `src/core/config.js`. `x` e `y` posicionan el ancla, `w` y `h` delimitan la caja de ajuste, `ax` y `ay` son fracciones de dicha caja y `scale` es una escala uniforme opcional para entidades. La textura se centra dentro de la caja sin deformarse; usa márgenes transparentes en tus sprites si quieres ajustar su silueta sin editar el código. Los paneles usan cajas con ancla superior izquierda y sin escala adicional, compartidas con su área HTML. Tras añadir o cambiar un archivo, recarga el navegador; para un nuevo despliegue ejecuta `npm run build`.

Las carpetas `animations/`, `audio/music/`, `audio/sfx/` y `fonts/` quedan reservadas para recursos propios futuros.
