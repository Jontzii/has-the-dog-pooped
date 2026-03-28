import { createServerFn } from '@tanstack/react-start';
import { prisma } from '../lib/prisma';

export const getUser = createServerFn({ method: 'GET' })
  .inputValidator((data: unknown) => data as { userId: number })
  .handler(async ({ data }) => {
    return await prisma.user.findUnique({ where: { id: data.userId } });
  });
