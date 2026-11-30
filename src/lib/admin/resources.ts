import 'server-only';
import type { Prisma } from '@prisma/client';
import type { z } from 'zod';
import { prisma } from '@/lib/db';
import { parseStringList } from '@/lib/json';
import { CertificateSchema, GallerySchema, ProjectSchema } from './schemas';

/** Minimal structural view of a Prisma model delegate used by the generic CRUD routes. */
type Delegate = {
  findMany(args: { orderBy: object[] }): Promise<Record<string, unknown>[]>;
  findUnique(args: { where: { id: string } }): Promise<Record<string, unknown> | null>;
  create(args: { data: Record<string, unknown> }): Promise<Record<string, unknown>>;
  update(args: { where: { id: string }; data: Record<string, unknown> }): Promise<Record<string, unknown>>;
  delete(args: { where: { id: string } }): Promise<unknown>;
  aggregate(args: { _max: { order: true } }): Promise<{ _max: { order: number | null } }>;
};

type Db = Prisma.TransactionClient;

type Resource = {
  schema: z.ZodTypeAny;
  /** Pass a transaction client to run inside `prisma.$transaction`. */
  delegate: (db?: Db) => Delegate;
  toDb: (input: Record<string, unknown>) => Record<string, unknown>;
  fromDb: (row: Record<string, unknown>) => Record<string, unknown>;
};

const identity = (r: Record<string, unknown>) => r;

export const RESOURCES = {
  projects: {
    schema: ProjectSchema,
    delegate: (db: Db = prisma) => db.project as unknown as Delegate,
    toDb: (i) => ({ ...i, architecture: JSON.stringify(i.architecture ?? []), techStack: JSON.stringify(i.techStack ?? []) }),
    fromDb: (r) => ({ ...r, architecture: parseStringList(r.architecture as string), techStack: parseStringList(r.techStack as string) }),
  },
  certificates: {
    schema: CertificateSchema,
    delegate: (db: Db = prisma) => db.certificate as unknown as Delegate,
    toDb: identity,
    fromDb: identity,
  },
  gallery: {
    schema: GallerySchema,
    delegate: (db: Db = prisma) => db.galleryItem as unknown as Delegate,
    toDb: identity,
    fromDb: identity,
  },
} satisfies Record<string, Resource>;

export type ResourceName = keyof typeof RESOURCES;

export function getResource(name: string): Resource | null {
  return Object.prototype.hasOwnProperty.call(RESOURCES, name) ? RESOURCES[name as ResourceName] : null;
}
