// Worker delante de los archivos estáticos del sitio.
// Lleva todo al dominio principal y a HTTPS con una redirección permanente:
//   http://… → https://…   y   organizacionluciernagas.com.ve → www.organizacionluciernagas.com.ve
// Todo lo demás lo sirven los archivos estáticos, con las cabeceras de _headers.
// Los videos (.mp4/.webm) aceptan peticiones parciales (Range), que Safari en iPhone necesita para reproducirlos.
// En la vista previa local (wrangler dev --var ENTORNO:local) no se redirige nada.
const PRINCIPAL = 'www.organizacionluciernagas.com.ve';
const SIN_WWW = 'organizacionluciernagas.com.ve';

export default {
  async fetch(request, env) {
    if (env.ENTORNO === 'local') return servir(request, env);
    const url = new URL(request.url);
    const enProduccion = url.hostname === PRINCIPAL || url.hostname === SIN_WWW;
    if (enProduccion && (url.protocol === 'http:' || url.hostname !== PRINCIPAL)) {
      url.protocol = 'https:';
      url.hostname = PRINCIPAL;
      url.port = '';
      return Response.redirect(url.toString(), 301);
    }
    return servir(request, env);
  },
};

async function servir(request, env) {
  const url = new URL(request.url);
  const esVideo = /\.(mp4|webm)$/i.test(url.pathname);
  if (!esVideo) return env.ASSETS.fetch(request);

  const res = await env.ASSETS.fetch(request);
  if (res.status !== 200) return res;
  const headers = new Headers(res.headers);
  headers.set('Accept-Ranges', 'bytes');

  const range = request.headers.get('Range');
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!m || (m[1] === '' && m[2] === '')) {
    return new Response(res.body, { status: 200, headers });
  }

  // "bytes=0-" (lo que piden Chrome y Firefox al empezar): enviar el archivo en flujo, sin esperar a leerlo entero.
  const largo = Number(res.headers.get('Content-Length'));
  if (m[1] === '0' && m[2] === '' && largo > 0) {
    headers.set('Content-Range', `bytes 0-${largo - 1}/${largo}`);
    headers.set('Content-Length', String(largo));
    return new Response(request.method === 'HEAD' ? null : res.body, { status: 206, headers });
  }

  const datos = await res.arrayBuffer();
  const total = datos.byteLength;
  let inicio, fin;
  if (m[1] === '') {            // bytes=-N  (los últimos N bytes)
    inicio = Math.max(0, total - Number(m[2]));
    fin = total - 1;
  } else {
    inicio = Number(m[1]);
    fin = m[2] === '' ? total - 1 : Math.min(Number(m[2]), total - 1);
  }
  if (inicio >= total || inicio > fin) {
    headers.set('Content-Range', `bytes */${total}`);
    headers.delete('Content-Length');
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${inicio}-${fin}/${total}`);
  headers.set('Content-Length', String(fin - inicio + 1));
  return new Response(request.method === 'HEAD' ? null : datos.slice(inicio, fin + 1), { status: 206, headers });
}
