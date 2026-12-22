// Avisos en el móvil: los manda la base de datos cada 10 minutos si hay alguno pendiente; la app solo puede pedir uno de prueba para sí misma.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { envia, nuevasClaves } from "./push.js";

const APP = "https://marioblanco02.github.io/truskulus-fantasy/";
const DATOS = "https://raw.githubusercontent.com/MarioBlanco02/truskulus-fantasy/main/data.json";
const claveServidor = () => { try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); if (k.default) return k.default; } catch { /* proyecto sin claves nuevas */ } return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!; };
const db = createClient(Deno.env.get("SUPABASE_URL")!, claveServidor(), { auth: { persistSession: false, autoRefreshToken: false } });
const cors = { "Access-Control-Allow-Origin": "https://marioblanco02.github.io", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const res = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function config() {
  const lee = async () => { const { data, error } = await db.from("avisos_config").select("*").single(); if (error) throw error; return data; };
  let c = await lee();
  if (!c.vapid_publica) {
    const k = await nuevasClaves();
    await db.from("avisos_config").update({ vapid_publica: k.publica, vapid_privada: k.privada }).eq("id", true).is("vapid_publica", null);
    c = await lee();
  }
  return { secreto: c.secreto as string, claves: { publica: c.vapid_publica, privada: c.vapid_privada } };
}
async function manda(member: string, msg: Record<string, string>, claves: unknown) {
  const { data } = await db.from("avisos_moviles").select("endpoint,p256dh,auth").eq("member_id", member);
  const r = await Promise.all((data ?? []).map(async (m) => {
    try { const s = await envia(m, msg, claves, APP); if (s === 404 || s === 410) await db.from("avisos_moviles").delete().eq("endpoint", m.endpoint); return s; }
    catch (e) { console.warn("envío", (e as Error).message); return 0; }
  }));
  if (r.some((s) => s < 200 || s > 299)) console.warn("respuestas", r.join(","));
  return r;
}
const hora = (d: Date) => d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
const dia = (d: Date) => { const f = (x: Date) => x.toLocaleDateString("en-CA", { timeZone: "Europe/Madrid" }), n = Date.now(); return f(d) === f(new Date(n)) ? "hoy" : f(d) === f(new Date(n + 864e5)) ? "mañana" : "el " + d.toLocaleDateString("es-ES", { weekday: "long", timeZone: "Europe/Madrid" }); };

function mensaje(p: { tipo: string; jornada: number; kickoff: string }, m: any) {
  const k = new Date(p.kickoff), cierre = new Date(k.getTime() + 3 * 864e5), rival = m.esLocal ? m.visitante : m.local, cuando = m.hora ? `${dia(k)} a las ${hora(k)}` : `${dia(k)} (hora por confirmar)`;
  const t: Record<string, [string, string, string]> = {
    siete: [`Haz tu 7 de la J${p.jornada}`, `Jugamos ${cuando} contra ${rival}. Si no lo confirmas, no suma.`, "siete"],
    siete_ultimo: [`Última llamada: tu 7 de la J${p.jornada}`, `Se cierra al empezar el partido, ${cuando}.`, "siete"],
    voto: [`Vota al MVP de la J${p.jornada}`, `Elige a los 3 mejores. Cierra ${dia(cierre)} a las ${hora(cierre)}.`, "voto"],
    voto_ultimo: [`Se acaba el tiempo para votar la J${p.jornada}`, `La votación cierra ${dia(cierre)} a las ${hora(cierre)}.`, "voto"],
    cartas: [`Votación de la J${p.jornada} cerrada`, "Entra a descubrir si hay cartas nuevas para tu álbum.", "cartas"],
  };
  const [titulo, texto, ir] = t[p.tipo]; return { t: titulo, b: texto, u: "#" + ir, g: p.tipo.split("_")[0] + p.jornada };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return res({ error: "método" }, 405);
  try {
    const c = await config(), token = (req.headers.get("authorization") ?? "").replace(/^Bearer /, "");
    if (req.headers.get("x-avisos") !== c.secreto) {                 // desde la app: un aviso de prueba, solo para quien lo pide
      const { data } = await db.auth.getUser(token); if (!data?.user) return res({ error: "sin permiso" }, 401);
      const r = await manda(data.user.id, { t: "¡Enhorabuena, ya tienes la app!", b: "Te avisaremos para hacer tu 7, votar al MVP y abrir tus cartas.", u: "", g: "prueba" }, c.claves);
      return res({ enviados: r.filter((s) => s >= 200 && s < 300).length });
    }
    const { data: pend, error } = await db.rpc("avisos_pendientes"); if (error) throw error;
    if (!pend?.length) return res({ pendientes: 0 });
    const d = await (await fetch(DATOS)).json(); let enviados = 0;
    for (const p of pend) {
      const m = d.partidos.find((x: any) => x.jornada === p.jornada && !x.descansa); if (!m) continue;
      const acta = d.estadisticas[String(m.matchId)], post = !p.tipo.startsWith("siete");
      if (post && !acta) continue;                                   // sin acta todavía: se intentará más tarde
      const clave = { member_id: p.member_id, jornada: p.jornada, tipo: p.tipo };
      const { data: mio } = await db.from("avisos_enviados").upsert(clave, { onConflict: "member_id,jornada,tipo", ignoreDuplicates: true }).select(); if (!mio?.length) continue;
      if (p.tipo.startsWith("voto") && !acta.some((x: any) => x.userId === p.player_id && x.jugo)) continue;   // solo votan quienes jugaron
      const r = await manda(p.member_id, mensaje(p, m), c.claves), bien = r.filter((s) => s >= 200 && s < 300).length; enviados += bien;
      if (!bien && r.some((s) => s === 0 || s === 429 || s >= 500)) await db.from("avisos_enviados").delete().match(clave);   // fallo pasajero: se repite
    }
    return res({ pendientes: pend.length, enviados });
  } catch (e) { console.error((e as Error).message); return res({ error: "interno" }, 500); }
});
