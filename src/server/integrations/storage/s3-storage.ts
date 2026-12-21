import "server-only";
import { CreateBucketCommand, HeadBucketCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

export interface StoragePutInput {
  key: string;
  body: Uint8Array;
  contentType: string;
  visibility: "PUBLIC" | "PRIVATE";
}

export interface StorageAdapter {
  put(input: StoragePutInput): Promise<void>;
}

interface S3Config {
  endpoint: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBucket: string;
  privateBucket: string;
  createBuckets: boolean;
}

function readConfig(): S3Config | null {
  const e = process.env;
  if (!e.S3_ENDPOINT || !e.S3_ACCESS_KEY_ID || !e.S3_SECRET_ACCESS_KEY || !e.S3_BUCKET_PUBLIC || !e.S3_BUCKET_PRIVATE) return null;
  return {
    endpoint: e.S3_ENDPOINT,
    region: e.S3_REGION || "us-east-1",
    accessKeyId: e.S3_ACCESS_KEY_ID,
    secretAccessKey: e.S3_SECRET_ACCESS_KEY,
    publicBucket: e.S3_BUCKET_PUBLIC,
    privateBucket: e.S3_BUCKET_PRIVATE,
    // En producción los buckets se aprovisionan fuera de la aplicación.
    createBuckets: e.APP_ENV !== "production",
  };
}

class S3Storage implements StorageAdapter {
  private readonly client: S3Client;
  private readonly ensured = new Set<string>();

  constructor(private readonly config: S3Config) {
    this.client = new S3Client({ endpoint: config.endpoint, region: config.region, forcePathStyle: true, credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey } });
  }

  async put(input: StoragePutInput): Promise<void> {
    const bucket = input.visibility === "PUBLIC" ? this.config.publicBucket : this.config.privateBucket;
    await this.ensureBucket(bucket);
    await this.client.send(new PutObjectCommand({ Bucket: bucket, Key: input.key, Body: input.body, ContentType: input.contentType, ContentDisposition: "inline" }));
  }

  private async ensureBucket(bucket: string): Promise<void> {
    if (this.ensured.has(bucket) || !this.config.createBuckets) return;
    try {
      await this.client.send(new HeadBucketCommand({ Bucket: bucket }));
    } catch {
      await this.client.send(new CreateBucketCommand({ Bucket: bucket }));
    }
    this.ensured.add(bucket);
  }
}

let cached: StorageAdapter | null | undefined;

/** null = almacenamiento no configurado (estado real, sin simular cargas). */
export function getStorage(): StorageAdapter | null {
  if (cached !== undefined) return cached;
  const config = readConfig();
  cached = config ? new S3Storage(config) : null;
  return cached;
}
