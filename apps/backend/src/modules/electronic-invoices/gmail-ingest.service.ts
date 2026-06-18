import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';
import AdmZip from 'adm-zip';

export interface ImapConfig {
  host?: string;
  port?: number;
  user: string;
  password: string;
  mailbox?: string;
  since?: string; // YYYY-MM-DD
  subjectFilter?: string;
}

export interface XmlAttachment {
  originalname: string;
  buffer: Buffer;
}

@Injectable()
export class GmailIngestService {
  private readonly logger = new Logger(GmailIngestService.name);

  /**
   * Se conecta al buzon, recorre los correos (por fecha) y devuelve todos los
   * XML que encuentra en los adjuntos, descomprimiendo los .zip.
   */
  async fetchXmlAttachments(config: ImapConfig): Promise<XmlAttachment[]> {
    if (!config.user || !config.password) {
      throw new BadRequestException('Faltan credenciales de correo (user/password)');
    }

    const client = new ImapFlow({
      host: config.host || 'imap.gmail.com',
      port: config.port || 993,
      secure: true,
      auth: { user: config.user, pass: config.password },
      logger: false,
    });

    const xmls: XmlAttachment[] = [];

    try {
      await client.connect();
    } catch (e) {
      throw new BadRequestException(
        `No fue posible conectar al correo: ${(e as Error).message}. ` +
          `Verifica que sea una contrasena de aplicacion de Gmail y que IMAP este habilitado.`,
      );
    }

    const lock = await client.getMailboxLock(config.mailbox || 'INBOX');
    try {
      const criteria: any = {};
      if (config.since) criteria.since = new Date(config.since);
      if (config.subjectFilter) criteria.subject = config.subjectFilter;
      // si no hay criterios, evita traer todo el buzon
      if (!config.since) {
        const d = new Date();
        d.setDate(d.getDate() - 30);
        criteria.since = d;
      }

      const uids = await client.search(criteria, { uid: true });
      this.logger.log(`Correos encontrados: ${(uids || []).length}`);

      if (uids && uids.length) {
        for await (const msg of client.fetch(
          { uid: uids.join(',') },
          { uid: true, source: true },
        )) {
          try {
            const mail = await simpleParser(msg.source as Buffer);
            for (const att of mail.attachments || []) {
              this.collectFromAttachment(att.filename || 'adjunto', att.content, xmls);
            }
          } catch (e) {
            this.logger.warn(`Correo UID ${msg.uid} ilegible: ${(e as Error).message}`);
          }
        }
      }
    } finally {
      lock.release();
      await client.logout().catch(() => undefined);
    }

    return xmls;
  }

  /** Agrega XML de un adjunto: si es .zip lo descomprime, si es .xml lo usa directo. */
  private collectFromAttachment(name: string, content: Buffer, out: XmlAttachment[]) {
    const lower = name.toLowerCase();
    if (lower.endsWith('.zip')) {
      try {
        const zip = new AdmZip(content);
        for (const entry of zip.getEntries()) {
          if (!entry.isDirectory && entry.entryName.toLowerCase().endsWith('.xml')) {
            out.push({ originalname: entry.entryName, buffer: entry.getData() });
          }
        }
      } catch (e) {
        this.logger.warn(`ZIP ${name} corrupto: ${(e as Error).message}`);
      }
    } else if (lower.endsWith('.xml')) {
      out.push({ originalname: name, buffer: content });
    }
  }
}
