# Instrucciones para agentes en JudgeGame

- Mantén JavaScript vanilla con módulos ES, PixiJS 8, Matter.js 0.20, Vite, npm y Vitest. No añadas frameworks de interfaz, TypeScript, backend, bases de datos ni un ECS completo.
- Usa nombres de código en inglés, texto de interfaz y documentación en español y JSDoc para contratos relevantes. Usa `textContent` para datos mostrados.
- `Game` coordina; `GameState` valida; las escenas montan/desmontan; las entidades representan objetos y notifican activaciones. Mantén la evaluación y los datos independientes de Pixi y Matter.
- Las interacciones pasan por la máquina de estados. Conserva un solo modal y un solo ticker. Libera UI, vistas y cuerpos al abandonar la escena, sin destruir texturas compartidas.
- Define los casos, personajes y derechos en JSON con IDs estables. No inventes artículos ni sanciones reales. Identifica el material provisional antes de publicarlo.
- Centraliza rutas en `assets.json` y geometría en `config.js`. Conserva el fallback etiquetado, el escalado uniforme y nearest neighbor. No generes, descargues ni sobrescribas sprites del usuario.
- Tras modificar código, ejecuta `npm test` y `npm run build`. Si afecta al flujo, prueba una ronda en el navegador, incluyendo confirmación y reanudación. Actualiza la documentación con las decisiones relevantes.
