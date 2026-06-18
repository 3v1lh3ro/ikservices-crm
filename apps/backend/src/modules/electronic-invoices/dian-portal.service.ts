import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import AdmZip from 'adm-zip';
import { XmlAttachment } from './gmail-ingest.service';

const BASE = 'https://catalogo-vpfe.dian.gov.co';
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

export interface PortalSyncOptions {
  link: string; // enlace AuthToken pegado por el usuario
  direction: 'RECEIVED' | 'SENT';
  from?: string; // YYYY-MM-DD
  to?: string;
  filterType?: number; // 3 = Recibidos (confirmado por HAR)
}

/** Cookie jar minimo en memoria. */
class CookieJar {
  private jar = new Map<string, string>();
  absorb(res: Response) {
    const setCookies = (res.headers as any).getSetCookie?.() ?? [];
    for (const c of setCookies) {
      const pair = c.split(';')[0];
      const i = pair.indexOf('=');
      if (i > 0) this.jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
    }
  }
  header() {
    return [...this.jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  }
  get size() {
    return this.jar.size;
  }
}

@Injectable()
export class DianPortalService {
  private readonly logger = new Logger(DianPortalService.name);

  /** fetch con jar de cookies y seguimiento manual de redirecciones. */
  private async req(
    url: string,
    init: RequestInit & { jar: CookieJar },
    redirects = 6,
  ): Promise<Response> {
    const { jar, ...opts } = init;
    let current = url;
    let method = (opts.method as string) || 'GET';
    let body = opts.body;

    for (let hop = 0; hop <= redirects; hop++) {
      const res: Response = await fetch(current, {
        ...opts,
        method,
        body,
        redirect: 'manual',
        headers: {
          'User-Agent': UA,
          Accept: '*/*',
          Cookie: jar.header(),
          ...(opts.headers as Record<string, string>),
        },
      });
      jar.absorb(res);

      if ([301, 302, 303, 307, 308].includes(res.status)) {
        const loc = res.headers.get('location');
        if (!loc) return res;
        current = new URL(loc, current).toString();
        // 303 y 302 sobre POST -> GET sin body
        if (res.status === 303 || (res.status === 302 && method === 'POST')) {
          method = 'GET';
          body = undefined;
        }
        continue;
      }
      return res;
    }
    throw new BadRequestException('Demasiadas redirecciones al iniciar sesion en la DIAN');
  }

  /** Descarga todos los XML del portal para el rango dado. */
  async fetchXmls(opts: PortalSyncOptions): Promise<XmlAttachment[]> {
    if (!/\/User\/AuthToken/i.test(opts.link)) {
      throw new BadRequestException('El enlace no es un AuthToken valido de la DIAN');
    }
    const jar = new CookieJar();

    // 1) Iniciar sesion con el enlace magico
    const auth = await this.req(opts.link, { jar });
    if (jar.size === 0) {
      throw new BadRequestException(
        'El enlace no inicio sesion (puede estar vencido o ya usado). Genera uno nuevo.',
      );
    }
    await auth.text().catch(() => undefined);

    // 2) Cargar la pagina para obtener el token anti-CSRF
    const pagePath = opts.direction === 'SENT' ? '/Document/Sent' : '/Document/Received';
    const pageRes = await this.req(`${BASE}${pagePath}`, {
      jar,
      headers: { Accept: 'text/html' },
    });
    const html = await pageRes.text();
    const token = this.extractToken(html);
    if (!token) {
      throw new BadRequestException(
        'No se pudo obtener el token de la sesion DIAN. El enlace pudo expirar.',
      );
    }

    // 3) Listar documentos (paginado)
    const filterType = opts.filterType ?? (opts.direction === 'SENT' ? 2 : 3);
    const docs = await this.listAllDocuments(jar, token, opts, filterType, pagePath);
    this.logger.log(`Documentos listados: ${docs.length}`);

    // 4) Descargar el ZIP de cada documento y extraer los XML
    const xmls: XmlAttachment[] = [];
    for (const doc of docs) {
      const id = doc.Id;
      if (!id) continue;
      try {
        const zipRes = await this.req(
          `${BASE}/Document/DownloadZipFiles?trackId=${encodeURIComponent(id)}`,
          { jar, headers: { Referer: `${BASE}${pagePath}` } },
        );
        if (!zipRes.ok) {
          this.logger.warn(`ZIP ${doc.SerieAndNumber}: HTTP ${zipRes.status}`);
          continue;
        }
        const buf = Buffer.from(await zipRes.arrayBuffer());
        this.extractZip(buf, doc.SerieAndNumber || id, xmls);
      } catch (e) {
        this.logger.warn(`Error bajando ${doc.SerieAndNumber}: ${(e as Error).message}`);
      }
    }
    return xmls;
  }

  private extractToken(html: string): string | null {
    const m = html.match(
      /name="__RequestVerificationToken"[^>]*value="([^"]+)"/i,
    );
    return m ? m[1] : null;
  }

  private async listAllDocuments(
    jar: CookieJar,
    token: string,
    opts: PortalSyncOptions,
    filterType: number,
    pagePath: string,
  ): Promise<any[]> {
    const pageSize = 100;
    const all: any[] = [];
    let start = 0;
    let total = Infinity;

    while (start < total) {
      const body = new URLSearchParams({
        draw: '1',
        start: String(start),
        length: String(pageSize),
        DocumentKey: '',
        SerieAndNumber: '',
        SenderCode: '',
        ReceiverCode: '',
        StartDate: opts.from ?? '',
        EndDate: opts.to ?? '',
        DocumentTypeId: '00',
        Status: '0',
        IsNextPage: 'false',
        FilterType: String(filterType),
        blockIndex: '0',
        RadianStatus: '0',
        __RequestVerificationToken: token,
      }).toString();

      const res = await this.req(`${BASE}/Document/GetDocumentsPageToken`, {
        jar,
        method: 'POST',
        body,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'X-Requested-With': 'XMLHttpRequest',
          Origin: BASE,
          Referer: `${BASE}${pagePath}`,
        },
      });

      const text = await res.text();
      let json: any;
      try {
        json = JSON.parse(text);
      } catch {
        throw new BadRequestException(
          'La DIAN no devolvio el listado esperado (sesion expirada o estructura cambiada).',
        );
      }
      const data: any[] = json.data ?? [];
      all.push(...data);
      total = Number(json.recordsTotal ?? json.recordsFiltered ?? all.length);
      if (data.length === 0) break;
      start += pageSize;
    }
    return all;
  }

  private extractZip(buf: Buffer, label: string, out: XmlAttachment[]) {
    try {
      const zip = new AdmZip(buf);
      for (const entry of zip.getEntries()) {
        if (!entry.isDirectory && entry.entryName.toLowerCase().endsWith('.xml')) {
          out.push({ originalname: entry.entryName, buffer: entry.getData() });
        }
      }
    } catch (e) {
      this.logger.warn(`ZIP ${label} ilegible: ${(e as Error).message}`);
    }
  }
}
