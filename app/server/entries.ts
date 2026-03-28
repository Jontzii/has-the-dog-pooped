import { createServerFn } from "@tanstack/react-start";
import { prisma } from "../lib/prisma";

export const getEntries = createServerFn({ method: "GET" }).handler(
  async () => {
    return await prisma.entry.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    });
  }
);

export const addEntry = createServerFn({ method: "POST" })
  .inputValidator(
    (data: unknown) => data as { type: "poop" | "feed"; note?: string }
  )
  .handler(async ({ data }) => {
    return await prisma.entry.create({
      data: {
        type: data.type,
        note: data.note ?? null,
      },
    });
  });
