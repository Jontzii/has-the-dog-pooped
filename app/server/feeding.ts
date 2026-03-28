import { createServerFn } from '@tanstack/react-start';
import { prisma } from '../lib/prisma';

const PAGE_SIZE = 50;

export type FoodType = 'dry_food' | 'wet_food' | 'other';

export type FeedingEntryWithUser = {
  id: number;
  dogId: string | null;
  userId: number;
  amountGrams: number;
  foodType: string;
  note: string | null;
  givenAt: Date;
  createdAt: Date;
  user: { name: string };
};

export const getFeedingEntries = createServerFn({ method: 'GET' })
  .inputValidator(
    (data: unknown) =>
      data as {
        dogId: string;
        cursor?: number;
      },
  )
  .handler(async ({ data }) => {
    const entries = await prisma.feedingEntry.findMany({
      where: { dogId: data.dogId },
      orderBy: { givenAt: 'desc' },
      take: PAGE_SIZE,
      ...(data.cursor != null ? { cursor: { id: data.cursor }, skip: 1 } : {}),
      include: { user: { select: { name: true } } },
    });
    return entries as FeedingEntryWithUser[];
  });

export const addFeedingEntry = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: unknown) =>
      data as {
        dogId: string;
        userId: number;
        amountGrams: number;
        foodType: FoodType;
        note?: string;
        givenAt?: string;
      },
  )
  .handler(async ({ data }) => {
    const entry = await prisma.feedingEntry.create({
      data: {
        dogId: data.dogId,
        userId: data.userId,
        amountGrams: data.amountGrams,
        foodType: data.foodType,
        note: data.note ?? null,
        givenAt: data.givenAt ? new Date(data.givenAt) : new Date(),
      },
      include: { user: { select: { name: true } } },
    });
    return entry as FeedingEntryWithUser;
  });

export const deleteFeedingEntry = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => data as { id: number; userId: number })
  .handler(async ({ data }) => {
    const entry = await prisma.feedingEntry.findUnique({ where: { id: data.id } });
    if (!entry) throw new Error('Entry not found');
    if (entry.userId !== data.userId) throw new Error('Not authorized to delete this entry');
    await prisma.feedingEntry.delete({ where: { id: data.id } });
  });
