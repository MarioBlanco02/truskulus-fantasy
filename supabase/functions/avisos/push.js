// Web Push con WebCrypto: cifrado aes128gcm (RFC 8291) y firma VAPID (RFC 8292). Funciona igual en Deno y en Node.
const te = new TextEncoder();
export const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const deB64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const une = (...p) => { const o = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of p) { o.set(x, i); i += x.length; } return o; };
const hkdf = async (sal, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sal, info }, await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]), n * 8));

export async function nuevasClaves() {
  const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  return { publica: b64(await crypto.subtle.exportKey("raw", k.publicKey)), privada: await crypto.subtle.exportKey("jwk", k.privateKey) };
}
export async function cifra(texto, p256dh, auth) {
  const ua = deB64(p256dh), sal = crypto.getRandomValues(new Uint8Array(16));
  const par = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const as = new Uint8Array(await crypto.subtle.exportKey("raw", par.publicKey));
  const comun = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []) }, par.privateKey, 256));
  const ikm = await hkdf(deB64(auth), comun, une(te.encode("WebPush: info\0"), ua, as), 32);
  const cek = await hkdf(sal, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16), nonce = await hkdf(sal, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]), une(te.encode(texto), new Uint8Array([2]))));
  return une(sal, new Uint8Array([0, 0, 16, 0, as.length]), as, c);
}
export async function firma(endpoint, publica, privada, contacto) {
  const j = (o) => b64(te.encode(JSON.stringify(o)));
  const t = j({ typ: "JWT", alg: "ES256" }) + "." + j({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: contacto });
  const k = await crypto.subtle.importKey("jwk", privada, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  return `vapid t=${t}.${b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, te.encode(t)))}, k=${publica}`;
}
export async function envia(movil, mensaje, claves, contacto) {
  const r = await fetch(movil.endpoint, { method: "POST", body: await cifra(JSON.stringify(mensaje), movil.p256dh, movil.auth), signal: AbortSignal.timeout(10000),
    headers: { "Content-Type": "application/octet-stream", "Content-Encoding": "aes128gcm", TTL: "14400", Urgency: "high", Authorization: await firma(movil.endpoint, claves.publica, claves.privada, contacto) } });
  await r.body?.cancel(); return r.status;
}
