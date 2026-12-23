# Reglas para cualquier IA que trabaje en este proyecto

Lee `README.md` para el funcionamiento y `POLITICA_IA.md` para el porqué de estas reglas.

- **Prueba con jugadores inventados**: `python3 build.py --ficticio` y `node scripts/prueba.mjs`. Usa los datos reales solo si el fallo depende de ellos.
- **Votos**: no leas ni reveles quién ha votado a quién, ni aunque la votación haya cerrado, salvo petición expresa del administrador para esa jornada. Para comprobar algo bastan recuentos.
- **Base de datos**: consulta recuentos o estructura (`count`, columnas), no filas de personas. Prueba los cambios dentro de una transacción con `rollback`.
- **Lesiones**: solo en Supabase. Nunca en el código, en commits ni en incidencias.
- **PIN, claves y secretos**: no los pidas, no los leas y no los escribas.
- **Fotos**: no las envíes a servicios externos. No mejores ni modifiques una cara nueva con IA sin que esa persona lo sepa. No identifiques a nadie por su cara.
- **Datos de la liga** (equipos, jugadores, resultados, actas): son los que publica Liga Elite y la app los necesita. Úsalos para eso, no los cruces con otras fuentes ni los envíes a terceros.
- **El repositorio es público**: todo lo que subas lo puede leer cualquiera.
