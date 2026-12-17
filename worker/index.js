// Worker delante de los archivos estáticos del sitio.
// Lleva todo al dominio principal y a HTTPS con una redirección permanente:
//   http://… → https://…   y   organizacionluciernagas.com.ve → www.organizacionluciernagas.com.ve
// Todo lo demás lo sirven los archivos estáticos, con las cabeceras de _headers.
// En la vista previa local (wrangler dev --var ENTORNO:local) no se redirige nada.
const PRINCIPAL = 'www.organizacionluciernagas.com.ve';
const SIN_WWW = 'organizacionluciernagas.com.ve';

export default {
  async fetch(request, env) {
    if (env.ENTORNO === 'local') return env.ASSETS.fetch(request);
    const url = new URL(request.url);
    const enProduccion = url.hostname === PRINCIPAL || url.hostname === SIN_WWW;
    if (enProduccion && (url.protocol === 'http:' || url.hostname !== PRINCIPAL)) {
      url.protocol = 'https:';
      url.hostname = PRINCIPAL;
      url.port = '';
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
