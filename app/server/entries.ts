import { createServerFn } from "@tanstack/react-start";
import { prisma } from "../lib/prisma";

export const getEntries = createServerFn({ method: "GET" })
  .inputValidator(
    (data: unknown) => data as { dogId?: number } | undefined
  )
  .handler(async ({ data }) => {
    return await prisma.entry.findMany({
      where: data?.dogId != null ? { dogId: data.dogId } : undefined,
      orderBy: { createdAt: "desc" },
      take: 20,
    });
  });

export const addEntry = createServerFn({ method: "POST" })
  .inputValidator(
    (data: unknown) =>
      data as { type: "poop" | "feed"; note?: string; dogId?: number }
  )
  .handler(async ({ data }) => {
    return await prisma.entry.create({
      data: {
        type: data.type,
        note: data.note ?? null,
        dogId: data.dogId ?? null,
      },
    });
  });
