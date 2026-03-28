import { createServerFn } from '@tanstack/react-start';
import { prisma } from '../lib/prisma';

const PAGE_SIZE = 50;

export type PoopType = 'firm_normal' | 'soft_runny' | 'diarrhea' | 'hard_constipated';

export type PoopEntryWithUser = {
  id: number;
  dogId: string | null;
  userId: number;
  poopType: string;
  note: string | null;
  occurredAt: Date;
  createdAt: Date;
  user: { name: string };
};

export const getPoopEntries = createServerFn({ method: 'GET' })
  .inputValidator(
    (data: unknown) =>
      data as {
        dogId: string;
        cursor?: number;
      },
  )
  .handler(async ({ data }) => {
    const entries = await prisma.poopEntry.findMany({
      where: { dogId: data.dogId },
      orderBy: { occurredAt: 'desc' },
      take: PAGE_SIZE,
      ...(data.cursor != null ? { cursor: { id: data.cursor }, skip: 1 } : {}),
      include: { user: { select: { name: true } } },
    });
    return entries as PoopEntryWithUser[];
  });

export const addPoopEntry = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: unknown) =>
      data as {
        dogId: string;
        userId: number;
        poopType: PoopType;
        note?: string;
        occurredAt?: string;
      },
  )
  .handler(async ({ data }) => {
    const entry = await prisma.poopEntry.create({
      data: {
        dogId: data.dogId,
        userId: data.userId,
        poopType: data.poopType,
        note: data.note ?? null,
        occurredAt: data.occurredAt ? new Date(data.occurredAt) : new Date(),
      },
      include: { user: { select: { name: true } } },
    });
    return entry as PoopEntryWithUser;
  });

export const deletePoopEntry = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => data as { id: number; userId: number })
  .handler(async ({ data }) => {
    const entry = await prisma.poopEntry.findUnique({ where: { id: data.id } });
    if (!entry) throw new Error('Entry not found');
    if (entry.userId !== data.userId) throw new Error('Not authorized to delete this entry');
    await prisma.poopEntry.delete({ where: { id: data.id } });
  });
