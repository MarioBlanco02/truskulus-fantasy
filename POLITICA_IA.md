# Política de uso de IA · Fantasy Truskulus

Versión 1, 23 de diciembre de 2026. Responsable: el administrador de la app (Blanco Jr).

## En qué se usa
La app **no usa IA mientras funciona**. Puntos, valores, cartas y textos salen de reglas fijas y ningún dato se envía a un modelo. La IA se ha usado para construirla y mantenerla:

| Uso | Datos | Dónde se procesan |
|---|---|---|
| Programar y operar la app (Claude, de Anthropic) | Datos de la liga y, hasta esta versión, también fotos, lesiones y votos | Servidores de Anthropic |
| Mejorar los retratos (GFPGAN y Real-ESRGAN) | Retratos de los jugadores | Entorno de trabajo, sin enviarlos a otros servicios |
| Comprobar que el retrato mejorado se parece al original (comparación facial) | Los mismos retratos | Igual. No forma parte de la app |

## Tipos de datos

| Tipo | Ejemplos | ¿Puede verlos la IA? |
|---|---|---|
| **Públicos de la liga** | Equipos, jugadores, resultados, estadísticas | Sí, para que la app funcione |
| **Internos** | Alineaciones, eventos apuntados | Solo recuentos, o lo necesario para resolver un fallo |
| **Confidenciales** | Votos, lesiones, fotos que suben los jugadores | No, salvo que el administrador lo pida para algo concreto |
| **Secretos** | PIN, claves | Nunca |

## Reglas
1. Las pruebas se hacen con jugadores inventados.
2. Ninguna decisión sobre una persona la toma una IA. Las cartas salen de las reglas, y si el administrador las fija a mano, es una decisión humana.
3. No se mejora ni se modifica la cara de nadie nuevo con IA sin que lo sepa.
4. En la cuenta de Claude con la que se trabaja debe estar desactivado el uso de los chats para entrenar modelos.
5. Cualquier jugador puede pedir al administrador que se quite su retrato o se borren sus datos.
6. Si se añade un uso nuevo de IA, se apunta aquí antes de publicarlo y se actualiza la nota de la app (Ranking > Baremo).

Las instrucciones que siguen las herramientas de IA están en `CLAUDE.md`.
