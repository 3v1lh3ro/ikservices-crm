// Prueba aislada del descargador del portal DIAN (no toca la base de datos).
// Uso:  node scripts/dian_portal_test.mjs <from YYYY-MM-DD> <to YYYY-MM-DD> [SENT]
// El enlace AuthToken se lee de docs/dian_link.txt
import { readFileSync } from 'fs';
import { XMLParser } from 'fast-xml-parser';
import AdmZip from 'adm-zip';

const BASE = 'https://catalogo-vpfe.dian.gov.co';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

const from = process.argv[2] || '';
const to = process.argv[3] || '';
const direction = process.argv[4] === 'SENT' ? 'SENT' : 'RECEIVED';
const link = readFileSync('F:/software/ikservices/docs/dian_link.txt', 'utf8').trim();

class Jar {
  m = new Map();
  absorb(res) { for (const c of (res.headers.getSetCookie?.() ?? [])) { const p = c.split(';')[0]; const i = p.indexOf('='); if (i > 0) this.m.set(p.slice(0, i).trim(), p.slice(i + 1).trim()); } }
  header() { return [...this.m].map(([k, v]) => `${k}=${v}`).join('; '); }
  get size() { return this.m.size; }
}

async function req(url, init, jar, redirects = 6) {
  let current = url, method = init.method || 'GET', body = init.body;
  for (let h = 0; h <= redirects; h++) {
    const res = await fetch(current, { method, body, redirect: 'manual', headers: { 'User-Agent': UA, Accept: '*/*', Cookie: jar.header(), ...(init.headers || {}) } });
    jar.absorb(res);
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const loc = res.headers.get('location'); if (!loc) return res;
      current = new URL(loc, current).toString();
      if (res.status === 303 || (res.status === 302 && method === 'POST')) { method = 'GET'; body = undefined; }
      continue;
    }
    return res;
  }
  throw new Error('demasiadas redirecciones');
}

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_', removeNSPrefix: true, parseTagValue: false, trimValues: true });
const txt = (n) => n == null ? null : (typeof n === 'object' ? (n['#text'] == null ? null : String(n['#text'])) : String(n));

(async () => {
  const jar = new Jar();
  console.log('1) Iniciando sesion con el enlace...');
  const auth = await req(link, {}, jar);
  await auth.text().catch(() => {});
  console.log('   cookies obtenidas:', jar.size, '| status final:', auth.status);
  if (jar.size === 0) { console.log('   ❌ El enlace no inicio sesion (vencido o ya usado).'); return; }

  const pagePath = direction === 'SENT' ? '/Document/Sent' : '/Document/Received';
  console.log(`2) Cargando ${pagePath} para el token...`);
  const page = await req(`${BASE}${pagePath}`, { headers: { Accept: 'text/html' } }, jar);
  const html = await page.text();
  const token = (html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/i) || [])[1];
  console.log('   token:', token ? 'OK' : '❌ NO ENCONTRADO');
  if (!token) return;

  console.log(`3) Listando documentos ${from}..${to} (${direction})...`);
  const filterType = direction === 'SENT' ? 2 : 3;
  const all = []; let start = 0, total = Infinity;
  while (start < total) {
    const body = new URLSearchParams({ draw: '1', start: String(start), length: '100', DocumentKey: '', SerieAndNumber: '', SenderCode: '', ReceiverCode: '', StartDate: from, EndDate: to, DocumentTypeId: '00', Status: '0', IsNextPage: 'false', FilterType: String(filterType), blockIndex: '0', RadianStatus: '0', __RequestVerificationToken: token }).toString();
    const res = await req(`${BASE}/Document/GetDocumentsPageToken`, { method: 'POST', body, headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest', Origin: BASE, Referer: `${BASE}${pagePath}` } }, jar);
    const t = await res.text();
    let j; try { j = JSON.parse(t); } catch { console.log('   ❌ respuesta no-JSON:', t.slice(0, 200)); return; }
    all.push(...(j.data || []));
    total = Number(j.recordsTotal ?? all.length);
    if (!(j.data || []).length) break;
    start += 100;
  }
  console.log('   documentos listados:', all.length, '/ total reportado:', total);

  console.log('4) Descargando ZIPs y extrayendo XML...');
  let xmls = 0, parsed = 0;
  for (const d of all.slice(0, 5)) { // solo 5 para la prueba
    const zr = await req(`${BASE}/Document/DownloadZipFiles?trackId=${encodeURIComponent(d.Id)}`, { headers: { Referer: `${BASE}${pagePath}` } }, jar);
    if (!zr.ok) { console.log(`   ${d.SerieAndNumber}: HTTP ${zr.status}`); continue; }
    const buf = Buffer.from(await zr.arrayBuffer());
    try {
      const zip = new AdmZip(buf);
      for (const e of zip.getEntries()) {
        if (e.entryName.toLowerCase().endsWith('.xml')) {
          xmls++;
          const root = parser.parse(e.getData().toString('utf8'));
          const doc = root.Invoice || root.CreditNote || root.AttachedDocument;
          if (doc) { parsed++; console.log(`   ✓ ${d.SerieAndNumber}  ${e.entryName}  CUFE:${(txt(doc.UUID) || 'envuelto').slice(0, 12)}  total:${txt(doc.LegalMonetaryTotal?.PayableAmount) || '-'}`); }
        }
      }
    } catch (err) { console.log(`   ${d.SerieAndNumber}: ZIP error ${err.message}`); }
  }
  console.log(`\nRESUMEN: ${all.length} docs listados · ${xmls} XML extraidos (de 5 probados) · ${parsed} parseados OK`);
})().catch(e => console.error('ERROR:', e.message));
