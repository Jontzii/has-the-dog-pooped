import { createServerFn } from "@tanstack/react-start";
import { prisma } from "../lib/prisma";

export const getOrCreateUser = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => data as { name: string })
  .handler(async ({ data }) => {
    const name = data.name.trim();
    const existing = await prisma.user.findFirst({ where: { name } });
    if (existing) return existing;
    return await prisma.user.create({ data: { name } });
  });

export const getUser = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => data as { userId: number })
  .handler(async ({ data }) => {
    return await prisma.user.findUnique({ where: { id: data.userId } });
  });
