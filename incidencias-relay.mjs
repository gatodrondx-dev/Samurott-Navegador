const CANAL_DGT = 'https://nap.dgt.es/datex2/v3/dgt/SituationPublication/datex2_v37.xml';
const cabeceras = { 'Access-Control-Allow-Origin': '*' };

export default {
  async fetch(request) {
    if (new URL(request.url).pathname !== '/') return new Response('Ruta no disponible', { status: 404, headers: cabeceras });
    if (request.method !== 'GET') return new Response('Usa GET', { status: 405, headers: { ...cabeceras, Allow: 'GET' } });
    try {
      const origen = await fetch(CANAL_DGT, { signal: AbortSignal.timeout(8500) });
      if (!origen.ok || !/xml/i.test(origen.headers.get('Content-Type') || '')) {
        return new Response('Canal de la DGT no disponible', { status: 502, headers: cabeceras });
      }
      return new Response(origen.body, {
        headers: { ...cabeceras, 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=30' }
      });
    } catch {
      return new Response('Canal de la DGT no disponible', { status: 502, headers: cabeceras });
    }
  }
};
