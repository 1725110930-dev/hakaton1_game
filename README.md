# JudgeGame · Sala de justicia

Videojuego educativo 2D con cinco casos ficticios. Abre la carta, escucha a las dos partes, consulta la libreta de leyes de Hidalgo y emite una sentencia. Las referencias son introductorias y las cantidades que puntúa el juego **no representan penas legales vigentes** ni constituyen asesoramiento.

## Instalación y ejecución

Requisitos: Node.js 20.19+ (rama 20) o 22.12+ y npm; navegador moderno con WebGL.

```sh
npm install
npm run dev
```

Abre la dirección que indica Vite (normalmente `http://localhost:5173`). Usa ratón o pantalla táctil para activar personajes y objetos. Los botones de la interfaz también se pueden usar con teclado, y `Esc` cierra los paneles.

1. Pulsa **Comenzar** para iniciar la música de fondo. Las partes entran al tribunal en cuatro segundos con el sonido del público. Después puedes pulsar los sprites para investigar; la **Carta** brilla como sugerencia, pero no es obligatoria.
2. Pulsa a cualquiera de las dos partes para leer una frase al azar. El texto se escribe solo y permanece dos segundos tras terminar; al volver a pulsar recibirás otro testimonio.
3. En la **Libreta**, elige una categoría del índice y luego una ficha en la página izquierda. Su contenido se escribe en la derecha; puedes saltar la animación con **Mostrar texto completo**.
4. Abre el **mazo**. Marca a una persona o a ambas, elige una categoría y selecciona una de las cuatro combinaciones de multa y prisión, sin teclear cifras. Para ganar el caso deben coincidir los cuatro datos con la clave. El acta desglosa el resultado y permite continuar la ronda.

```sh
npm test          # pruebas unitarias con Vitest
npm run build     # genera dist/
npm run preview   # sirve dist/ localmente para verificar la compilación
```

Publica `dist/` en un servidor estático; no abras `index.html` mediante `file://`. La base relativa de Vite permite publicar en un subdirectorio. El guardado `v3` conserva el caso sorteado, los resueltos y la puntuación. **Comenzar** continúa la ronda pendiente o inicia otra si ya se resolvieron todos los expedientes. No importa partidas anteriores evaluadas con reglas distintas.

## Carpetas

| Ruta | Contenido |
| --- | --- |
| `src/core/` | Ciclo principal, estados, escenas, carga de recursos y composición |
| `src/scenes/`, `src/entities/` | Escenas Pixi y entidades del tribunal |
| `src/ui/`, `src/styles/` | Paneles HTML, accesibilidad y estilos |
| `src/systems/` | Casos, derechos, evaluación, guardado, física y extensiones |
| `src/data/` | Catálogo JSON de casos, personajes, leyes y recursos |
| `public/assets/` | Ubicación de los PNG opcionales |
| `tests/`, `docs/` | Pruebas unitarias y documentación |

## Incorporar sprites

Copia los PNG respetando rutas, extensiones y mayúsculas: por ejemplo, `public/assets/backgrounds/court.png`, `public/assets/sprites/objects/desk.png` y `public/assets/sprites/characters/man_dark.png`. Recarga la página, o vuelve a compilar si despliegas desde `dist/`. No hay que cambiar el código. Si falta algún archivo, el juego muestra una figura etiquetada en su lugar. Consulta el [inventario completo](docs/ASSETS.md).

## Agregar casos y derechos

1. En `src/data/laws.json`, cada categoría tiene `id`, `title`, `code` y `entries`. Cada ficha tiene `id` único, `title`, `articles` y `text` (lista de párrafos). Puede incluir `prison` en meses, `fine.mxn`, `fine.basis`, `fine.note`, `communityService` y `extra` (lista de consecuencias).
2. Si hace falta, agrega a `characters.json` un `id`, `name` y un `sprite` que exista como alias en `assets.json`.
3. Agrega a `cases.json` un caso con `id`, `title`, `context`, dos `participants` (`left` y `right`, con `characterId`, `role` y `testimony`), `responsibleIds`, `feedback`, `lawId` y `rewardAnimationId` (`"gold-sparks"` o `null`). La ficha referenciada aporta la categoría y debe definir `prison` y `fine.mxn`, ambos en `0` si no aplica ninguna de esas penas.
4. Ejecuta `npm test`. Se sortea un expediente entre los pendientes; mantén los IDs si quieres preservar partidas guardadas.

Más detalles: [diseño](docs/GDD.md), [arquitectura](docs/ARCHITECTURE.md) y [hoja de ruta](docs/ROADMAP.md).
