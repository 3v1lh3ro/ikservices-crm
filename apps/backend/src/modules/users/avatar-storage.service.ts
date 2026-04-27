import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { Storage } from '@google-cloud/storage';
import { promises as fs } from 'fs';
import { extname, join } from 'path';

export interface UploadedAvatar {
  /** URL pública para guardar en `user.avatar` y consumir desde el frontend */
  url: string;
  /** Identificador interno (path local o nombre dentro del bucket) — útil para borrar */
  storageKey: string;
}

@Injectable()
export class AvatarStorageService {
  private readonly logger = new Logger(AvatarStorageService.name);
  private readonly bucketName: string | undefined;
  private readonly storage: Storage | null;
  private readonly localDir = join(process.cwd(), 'uploads', 'avatars');

  constructor() {
    this.bucketName = process.env.GCS_AVATARS_BUCKET;
    this.storage = this.bucketName ? new Storage() : null;
    if (this.bucketName) {
      this.logger.log(`Avatares en GCS: gs://${this.bucketName}`);
    } else {
      this.logger.log(`Avatares en disco local: ${this.localDir}`);
    }
  }

  isGcs(): boolean {
    return !!this.bucketName && !!this.storage;
  }

  async upload(file: Express.Multer.File): Promise<UploadedAvatar> {
    const ext = extname(file.originalname).toLowerCase() || '.jpg';
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;

    if (this.isGcs()) {
      const bucket = this.storage!.bucket(this.bucketName!);
      const objectName = `avatars/${filename}`;
      const blob = bucket.file(objectName);
      await blob.save(file.buffer, {
        contentType: file.mimetype,
        resumable: false,
        metadata: { cacheControl: 'public, max-age=86400' },
      });
      const url = `https://storage.googleapis.com/${this.bucketName}/${objectName}`;
      return { url, storageKey: objectName };
    }

    // Fallback local
    await fs.mkdir(this.localDir, { recursive: true });
    const localPath = join(this.localDir, filename);
    await fs.writeFile(localPath, file.buffer);
    const url = `/uploads/avatars/${filename}`;
    return { url, storageKey: url };
  }

  async deleteByUrl(url: string | null): Promise<void> {
    if (!url) return;

    // GCS URL
    if (url.startsWith('https://storage.googleapis.com/')) {
      if (!this.isGcs()) return; // sin acceso a GCS, no podemos borrar
      const prefix = `https://storage.googleapis.com/${this.bucketName}/`;
      if (!url.startsWith(prefix)) return;
      const objectName = url.slice(prefix.length);
      try {
        await this.storage!.bucket(this.bucketName!).file(objectName).delete({ ignoreNotFound: true });
      } catch (e: any) {
        this.logger.warn(`No se pudo borrar avatar GCS: ${e.message}`);
      }
      return;
    }

    // Path local
    if (url.startsWith('/uploads/avatars/')) {
      const filename = url.split('/').pop();
      if (!filename) return;
      const localPath = join(this.localDir, filename);
      try {
        await fs.unlink(localPath);
      } catch {
        // archivo ya no existe — ignorar
      }
    }
  }

  validate(file: Express.Multer.File): void {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.mimetype)) {
      throw new BadRequestException('Solo imágenes JPG, PNG, WEBP o GIF');
    }
    if (file.size > 3 * 1024 * 1024) {
      throw new BadRequestException('La imagen debe pesar menos de 3 MB');
    }
  }
}
