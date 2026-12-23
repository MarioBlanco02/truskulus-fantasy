# Fantasy Truskulus FC

Fantasy interno del equipo. Los datos salen de Liga Elite Fútbol (API pública, sin credenciales) y cada compañero monta su 7 inicial.

## Cómo funciona

| Pieza | Qué hace |
|---|---|
| `scrape.py` | Descarga plantilla, calendario, clasificación, actas, escudos y fotos → `data.json`. |
| `template.html` + `build.py` | Generan la web (`site/index.html`). Con `SUPABASE_URL` y `SUPABASE_ANON_KEY` activan el modo equipo; sin ellas funciona en local. |
| `supabase/schema.sql` | Tablas y seguridad: fichas, hora de cada jornada y 7 iniciales. |
| `scripts/sync_jornadas.py` | Sube a Supabase la hora de inicio de cada jornada. |
| `.github/workflows/actualizar.yml` | **Cada martes** actualiza los datos y vuelve a publicar la web. También se lanza a mano. |

Reglas del juego: puntos desde la J4, presupuesto = coste medio de 7 jugadores +5 % (se recalcula con el mercado), capitán x2, valor de mercado que se mueve tras cada partido. Se cambian al principio de `template.html` (`START_JORNADA`, `BUDGET`, `POINTS`).

## Eventos y votación MVP

- **Apuntar eventos** (Ranking → Jornadas): asistencias y tarjetas las apunta el equipo; los goles vienen del acta. Nadie puede apuntarse los suyos. Lo apuntado sustituye al dato de la liga.
- **Votación MVP** (Ranking → Jornadas): quien jugó vota a los 3 mejores (3, 2 y 1 puntos). El más votado suma +3, el 2.º +2 y el 3.º +1. Los votos son secretos hasta que cierra la votación, 3 días después del inicio del partido.
- Requiere ejecutar `supabase/002_eventos_y_votos.sql` una vez en el editor SQL.

## Cartas

Desde la J6, cada jornada reciben carta el más votado por el equipo y el destacado del partido por rendimiento (puntos, goles y asistencias); `CARD_OVERRIDES` permite fijarlas a mano en caso de empate. Hasta la J5 recibían carta los 2 con más votos y puntos. Antes: los 2 mejores (o el 1 que supere 6 puntos) recibían una carta con su foto, valoración y estadísticas. Se calculan en la propia app con las actas y los votos, así que aparecen solas tras la actualización del martes. Se ven en Inicio y en Ranking → Jornadas, y se pueden compartir como imagen.

Las cartas se revelan solas cuando cierra la votación del MVP (hasta entonces se ve un sobre cerrado). La edición cambia sola según la fecha del partido: **IF** (dorada), **Halloween** (24 oct – 1 nov), **Navidad** (1 dic – 6 ene), **San Valentín** (10 – 16 feb) y **Primavera** (20 mar – 20 abr). Al terminar la temporada aparece el **Equipo de la temporada**: los 7 con más puntos del fantasy, con una carta azul especial. Quien consigue carta recibe además una prima en su valor de mercado (+0,5 M€ el 1.º y +0,3 M€ el 2.º) y una etiqueta de carta especial en el Mercado hasta el siguiente partido. Todos empiezan con media 80 y ganan 1 punto de media por cada carta; la carta de esa jornada ya muestra el punto nuevo, y la ficha del jugador guarda todas sus cartas. Las herramientas de publicación (botón **Publicación para Instagram** y la descarga de cada carta en formato 4:5) solo las ve el administrador (`ADMIN_PLAYERS` en `template.html`). Cada jornada con cartas tiene un botón **Publicación para Instagram**, que genera la imagen 4:5 y un texto con el resultado, los goleadores, las cartas y el próximo partido, usando solo datos de las actas y las votaciones. Además de las ediciones por fecha, hay ediciones por contexto: **Goleada** (6 o más goles a favor) y **Gran duelo** (rival entre los 3 primeros). Los diseños son propios, no usan material oficial de ningún juego. Se editan en `EDITIONS` y `cardImage()` de `template.html`.

## Publicación semanal automática

Cada miércoles a las 19:00 UTC (después de cerrarse la votación) el flujo `publicacion.yml` genera las imágenes 4:5 de las cartas y el texto para Instagram con `scripts/publicacion.mjs`, los guarda como *artifact* de la ejecución y abre una incidencia en el repositorio con el texto. Solo lo ve quien tenga acceso al repositorio (tú), y GitHub te avisa por correo. También se puede lanzar a mano desde *Actions → Publicación semanal de cartas → Run workflow*.

## Tono de los textos de Instagram

Cada edición tiene su propio tono con bromas generales (`TONOS` en `template.html`): una frase según el resultado (victoria, empate o derrota), un guiño en cada carta, el cierre y un hashtag de la edición. Los datos del partido siguen siendo reales; las bromas no afirman nada sobre lo que pasó en el campo.

## Fotos y escudos

La liga ya no publica las fotos de los jugadores (la API devuelve `photoUrl` vacío desde diciembre). `scrape.py` conserva las imágenes que ya estaban guardadas en `data.json` cuando la liga no da nuevas, y las fotos que suben los propios jugadores desde su ficha (Supabase) tienen prioridad y también salen en las cartas de Instagram. Los archivos de la publicación semanal se guardan 3 días (el repositorio es público).

## Tu alineación y puntos

En Ranking → Jornadas, cada jornada que cuenta (desde la J4) muestra tu 7 sobre el campo con los puntos de cada jugador y, debajo, el desglose de dónde salen: jugar, goles, asistencias, tarjetas, bonus por el hueco, portería a cero, votación del MVP y capitán x2. En Inicio hay un acceso a tus puntos de la última jornada, y en la clasificación del fantasy se puede tocar a un compañero para ver su 7 (visible desde que empieza el partido).

## Desempate de cartas desde la J9

Si dos o más jugadores empatan (a votos o a rendimiento), tiene prioridad quien menos cartas tenía antes de esa jornada, y los que nunca han sacado ninguna van primero. Después se mira puntos acumulados y, por último, el identificador. Las cartas de la J9 salen por esta regla, sin fijarlas a mano. Si nadie vota, el texto de Instagram no menciona votación y explica el empate.

## Empates en la votación

Con empate los jugadores suman lo mismo y se salta el puesto siguiente (dos primeros con +3, el siguiente con +1). Si nadie vota, nadie recibe el bonus de MVP y las cartas se dan por puntos. Para las 2 cartas de la jornada se desempata por: votos, votos de primer puesto, puntos de la jornada, goles, asistencias y puntos acumulados.

## Votar al MVP

Mientras la votación está abierta, aparece un aviso arriba de **Inicio** y de **Ranking**, y un botón "Votar MVP" en "Tu alineación", que abre la votación en una hoja sin salir de la pantalla. Por defecto solo votan quienes jugaron el partido (`VOTE_ONLY_PLAYED` en `template.html`).

## Posiciones y lesionados

- **Posiciones:** cada jugador tiene 1 o 2 posiciones (`POSICIONES` en `template.html`). El lateral juega de defensa o de interior por la banda, y el extremo de delantero o de interior. La posición cuenta según el hueco: gol de defensa +2 extra, de portero +4 extra, y portería a cero (2 goles o menos encajados) +3 si va de portero o defensa. Con el portero lesionado, de portero puede ir cualquier jugador de campo. Los jugadores que aún no salen en Liga Elite se añaden a mano en `EXTRAS` (`template.html`); cuando la liga los publique se usan sus datos reales.
- **Lesionados:** cualquier compañero marca a un jugador como lesionado desde su ficha. Si no se presenta, no resta puntos ni valor de mercado, y no se puede elegir. Requiere ejecutar `supabase/003_lesiones.sql` una vez.

## Puesta en marcha (una sola vez)

1. **Supabase**: crea un proyecto en supabase.com (plan gratuito).
   - *Authentication → Providers → Email*: desactiva **Confirm email**.
   - *SQL Editor → New query*: pega `supabase/schema.sql` y pulsa **Run**.
   - *Project Settings → API*: copia la **Project URL**, la clave **anon** y la clave **service_role**.
2. **GitHub**: sube esta carpeta a un repositorio y, en *Settings → Secrets and variables → Actions*, crea:
   - `SUPABASE_URL` (Project URL)
   - `SUPABASE_ANON_KEY` (clave anon, es pública)
   - `SUPABASE_SERVICE_KEY` (clave service_role, **secreta**: solo en GitHub, nunca en el código ni en el chat)
3. *Settings → Pages → Source*: **GitHub Actions**.
4. *Actions → Actualizar y publicar → Run workflow*. Al acabar, la URL de la web aparece en el despliegue.
5. Comparte la URL por WhatsApp. Cada jugador elige su ficha y crea un PIN de 4 cifras.

## Qué ocurre cada martes

El flujo descarga las actas del domingo, recalcula puntos y valores, guarda la hora de las próximas jornadas en Supabase y publica la web. Si quieres cambiar el día, edita el `cron` del workflow.

## Límites conocidos

- El PIN protege contra despistes, no contra alguien decidido: es un juego entre amigos.
- El presupuesto y la formación se validan en la web, no en el servidor. El cierre del 7 al inicio del partido sí se valida en el servidor.
- El 7 de los demás no se ve hasta que empieza el partido.
- Las posiciones las elige cada jugador en su ficha. Hasta entonces se usan las provisionales de `DEFPOS`.
- Si la liga cambia su API, `scrape.py` puede dejar de funcionar.

## Diseño: cartas, carrusel y avisos

- `src/cartas.js` dibuja las cartas y el carrusel de Instagram; `src/estilos.css` es el diseño de la app. `build.py` los inserta en la web junto con `assets/` (tipografías Sofia Sans, licencia OFL, y los retratos: `recortes/` en HD y `recortes.json` con los avatares).
- **Ediciones por fecha** (solo las que coinciden con jornadas): Halloween, Black Friday, Navidad, Invierno, San Valentín, Primavera y Fin de temporada. **Por lo que pasa en el campo:** Revancha (ganar a quien nos ganó en la ida), Goleada (6 goles o más) y Gran duelo (rival entre los 3 primeros). Si no hay ninguna, En forma.
- **Cartas especiales por acumular:** 2.ª carta de la temporada, Doble IF; 3.ª, Triple IF; 4.ª, Leyenda. Son un reconocimiento: no cambian puntos, media ni valor de mercado.
- **Carrusel:** portada, una imagen por carta, cartas especiales y resumen del partido, numeradas en orden.
- **Avisos** (`avisos()`): votar, confirmar el 7, anotar asistencias, cartas nuevas y foto. Rojo si queda poco (24 h para votar, 48 h para el 7).
- Si un jugador sube su foto desde la app, sustituye a su recorte y sale en un medallón.
- **Resolución:** la carta se descarga a 2160×3024 y el carrusel a 2160×2700. La nitidez de las caras depende de la foto original (las de la liga eran de 128×128).
- J2 y J3 no aparecen en Jornadas, Ranking ni fichas; siguen calibrando el valor de mercado y sus cartas siguen en el álbum.

## Movimiento, sobres y reglas desde la J10
- **`src/efectos.js`**: transiciones, confeti, apertura del sobre de la jornada, reverso de las cartas y cierre de hojas con el dedo. Con "reducir movimiento" activado en el móvil, todo aparece sin animar.
- **Baremo 2** (`REGLAS2_DESDE = 10` y `R2` en `template.html`): victoria +2, empate +1, triplete +3, sin encajar +5 (portero y defensas), y el castigo del capitán ausente no se dobla. El valor de mercado se mueve respecto a la media del equipo en el partido. Las jornadas anteriores no cambian.
- **7 ideal**: el mejor 7 posible de cada jornada, sin mirar el presupuesto; aparece al cerrar la votación.
- **App instalable** (`assets/app/`): icono, manifiesto y `sw.js`. La red va siempre primero; la copia guardada solo se usa sin cobertura.

## Álbum y versiones especiales
- **`src/album.js`**: libro con tapa, plantilla, una página por jornada y los huecos que faltan. Se pasa con el dedo, las flechas o el índice. Las cartas llegan sueltas y se arrastran a su hueco (o se tocan); lo pegado se guarda en cada móvil.
- **Una sola carta por jornada y jugador**: al llegar a 2, 3 y 4 cartas, la de esa jornada sale con marco y distintivo de Doble IF, Triple IF o Leyenda (`HITOS` en `src/cartas.js`).
- **Por qué cada edición**: textos en `porque()`. El puesto del rival (`puestoRival` en `data.json`) se guarda al jugarse el partido, para que un Gran duelo no cambie después.
- **Miniaturas**: cada carta se dibuja una vez, con la pantalla quieta, y se guarda en el móvil.

## App en el móvil y avisos
- **Instalable (PWA)**: `assets/app/` (manifiesto, iconos y `sw.js`) y `src/movil.js` (guía para instalarla y botón para activar los avisos). En el iPhone los avisos exigen iOS 16.4 o posterior y la app instalada.
- **Cuándo avisa** (`avisos_pendientes()` en `supabase/005_avisos_movil.sql`, de 9:00 a 22:00): 7 sin confirmar, 24 h y 3 h antes del partido; voto pendiente, a los 2 días y 3 h antes de cerrar (solo a quienes jugaron); y al cerrar la votación. Cada aviso se manda una vez.
- **Cómo**: `pg_cron` revisa cada 10 minutos y, si toca, llama a la función `supabase/functions/avisos`. Las claves se crean solas y se quedan en la base de datos.
- **Gorros de temporada**: `src/gorros.js` los dibuja sobre el pelo con la posición `g` de `assets/recortes.json` (centro, ancho y giro de la cabeza). Quien sube su propia foto sale sin gorro.
- **Claves de Supabase**: la web usa la clave pública nueva. `SUPABASE_SERVICE_KEY` debe ser una clave secreta nueva (`sb_secret_...`): las antiguas dejan de valer a finales de 2026.
- **Cerrar una votación antes de tiempo**: `update jornadas set cierre_voto = now() where jornada = N;` Salen las cartas y el aviso, y nadie más puede votar.
- **Sobre**: cada carta sale boca abajo (`reversoCarta()` en `src/cartas.js`, con los colores de la edición) y se descubre al tocarla. Hasta abrir el sobre, esas cartas no salen en fichas, insignias ni recuentos (`cartasVistas()`).
- **Jornadas sin cartas**: su página del álbum es un cromo de equipo con todos los que jugaron.

## Seguridad y privacidad
- **Permisos mínimos** (`supabase/007_permisos_minimos.sql`): sin sesión solo se leen los horarios y qué fichas están ocupadas; con sesión, cada uno escribe lo suyo y nadie puede borrar. Las tablas y funciones nuevas nacen cerradas: hay que dar permisos a mano.
- **Lesiones**: son datos de salud. Solo en Supabase, nunca en el código ni en archivos del repositorio.
- **Web**: política de contenido (CSP) que solo permite hablar con la propia web y con Supabase, sin recursos de terceros, y `noindex` para que no salga en buscadores.
- **Uso de IA**: [`POLITICA_IA.md`](POLITICA_IA.md) dice qué puede ver una IA y qué no; `CLAUDE.md` son las reglas que siguen las herramientas.
- **Pruebas sin datos personales**: `python3 build.py --ficticio && node scripts/prueba.mjs` (necesita Playwright). Genera `site-prueba/` con jugadores inventados.
