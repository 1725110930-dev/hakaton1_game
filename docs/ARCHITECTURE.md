# Arquitectura

Módulos ES sin framework, sin backend y sin ECS. `main.js` crea `Game`, que conecta las dependencias, inicia Pixi, carga los recursos antes del menú y registra un único ticker. `SceneManager` monta/desmonta una escena a la vez y limpia Matter antes de destruir las vistas. El lienzo mantiene su tamaño lógico; el navegador lo escala de manera uniforme.

## Responsabilidades y flujo

- `AssetManager` decide si existe una textura cargada para cada alias. Las escenas comparten texturas durante la vida de la aplicación; destruir una vista no las descarga.
- `CourtScene` ordena fondo, secundarios, personajes, mesa, objetos, velo, objeto activo, interfaz y efectos. Mueve temporalmente la entidad activa por encima del velo y deshabilita los demás controles y zonas de interacción.
- `ui/` pinta las tarjetas con Pixi y superpone texto y controles HTML. El panel y su tarjeta usan el mismo desplazamiento desde el ticker. El foco se conserva entre el panel y su control de cierre. El ticker también avanza el diálogo por grafemas y el destello del acta; se respeta la preferencia de movimiento reducido.
- `AudioSystem` usa un reproductor por archivo. `Game` inicia la música en el primer **Comenzar** y la mantiene entre escenas. `CourtScene` detiene al público al concluir o cancelar la entrada, y el bucle de voz se activa sólo mientras la viñeta escribe grafemas.
- `CaseSystem` sortea entre pendientes y conserva el ID activo. `LawSystem` conserva el orden del índice y resuelve fichas por ID; las referencias repetidas pueden tener ejemplos distintos. `DialogueSystem` sortea frases sin repetirlas dentro del repertorio. `VerdictSystem` contrasta el conjunto de responsables con el caso y la categoría, los meses y los centavos con la ficha del libro. El acta y el libro usan la misma ficha: no hay una segunda tabla de sentencias.
- `Game` valida el envío, registra una sola vez en `EVALUATION` y espera el destello antes de abrir `RESULT`. `SaveSystem` encapsula `localStorage`; si no está disponible, la sesión continúa en memoria.
- `PhysicsSystem` usa `Engine` y `engine.world`. Acumula tiempo del ticker en pasos fijos de 1/60 s (hasta cinco por cuadro), sincroniza cuerpos con vistas y no crea un `Runner`. `rewardEffects.js` activa las chispas al acertar; se omiten si `PHYSICS_ENABLED` es falso o hay preferencia de movimiento reducido. Ni los datos ni la puntuación dependen de Matter.

## Estados

`BOOT → MENU → INTRO → INVESTIGATION`. `INTRO` controla la entrada de cuatro segundos de los NPC. La investigación puede abrir `BOOK_OPEN`, `LETTER_OPEN` o `VERDICT`; los diálogos no son modales ni cambian el estado. `EVALUATION` cubre el cambio a `RESULT` con un destello de ventana completa que permanece un segundo en blanco. El mismo botón del menú reanuda una ronda pendiente o inicia una nueva tras completarla.

`AudioSystem` reserva un punto de extensión silencioso. Para incorporar una recompensa, agrega una implementación al registro de efectos y referencia su identificador en JSON.
