import { createServerFn } from '@tanstack/react-start';
import type { Dog } from '@prisma/client';
import { randomInt } from 'node:crypto';
import { prisma } from '../lib/prisma';

export interface DogWithRole extends Dog {
  role: string;
}

export const getDogsForUser = createServerFn({ method: 'GET' })
  .inputValidator((data: unknown) => data as { userId: number })
  .handler(async ({ data }): Promise<DogWithRole[]> => {
    const dogUsers = await prisma.dogUser.findMany({
      where: { userId: data.userId },
      include: { dog: true },
      orderBy: { dog: { createdAt: 'asc' } },
    });
    return dogUsers.map((du) => ({ ...du.dog, role: du.role }));
  });

export const createDog = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => data as { name: string; userId: number })
  .handler(async ({ data }) => {
    const dog = await prisma.dog.create({
      data: {
        name: data.name.trim(),
        users: {
          create: { userId: data.userId, role: 'ADMIN' },
        },
      },
    });
    return dog;
  });

export const getDogMembers = createServerFn({ method: 'GET' })
  .inputValidator((data: unknown) => data as { dogId: string })
  .handler(async ({ data }) => {
    return await prisma.dogUser.findMany({
      where: { dogId: data.dogId },
      include: { user: true },
    });
  });

export const addDogMember = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => data as { dogId: string; userName: string; actingUserId: number })
  .handler(async ({ data }) => {
    // Only admins can add members
    const actor = await prisma.dogUser.findUnique({
      where: {
        userId_dogId: { userId: data.actingUserId, dogId: data.dogId },
      },
    });
    if (!actor || actor.role !== 'ADMIN') {
      throw new Error('Only admins can add members');
    }

    // Find or create the user by name
    const name = data.userName.trim();
    let user = await prisma.user.findFirst({ where: { name } });
    if (!user) {
      user = await prisma.user.create({ data: { name } });
    }

    // Add them as a member if not already
    return await prisma.dogUser.upsert({
      where: { userId_dogId: { userId: user.id, dogId: data.dogId } },
      create: { userId: user.id, dogId: data.dogId, role: 'MEMBER' },
      update: {},
    });
  });

export const removeDogMember = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: unknown) =>
      data as {
        dogId: string;
        targetUserId: number;
        actingUserId: number;
      },
  )
  .handler(async ({ data }) => {
    // Only admins can remove members (or users can remove themselves)
    const actor = await prisma.dogUser.findUnique({
      where: {
        userId_dogId: { userId: data.actingUserId, dogId: data.dogId },
      },
    });
    const isSelf = data.actingUserId === data.targetUserId;
    if (!isSelf && (!actor || actor.role !== 'ADMIN')) {
      throw new Error('Only admins can remove other members');
    }

    // Prevent removing the last admin
    const target = await prisma.dogUser.findUnique({
      where: {
        userId_dogId: { userId: data.targetUserId, dogId: data.dogId },
      },
    });
    if (target?.role === 'ADMIN') {
      const adminCount = await prisma.dogUser.count({
        where: { dogId: data.dogId, role: 'ADMIN' },
      });
      if (adminCount <= 1) {
        throw new Error('Cannot remove the last admin. Transfer admin rights first.');
      }
    }

    return await prisma.dogUser.delete({
      where: {
        userId_dogId: { userId: data.targetUserId, dogId: data.dogId },
      },
    });
  });

export const deleteDog = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => {
    const d = data as { dogId: string; actingUserId: number };
    if (!d.dogId || typeof d.dogId !== 'string') throw new Error('Invalid dogId');
    if (!d.actingUserId || typeof d.actingUserId !== 'number' || d.actingUserId <= 0)
      throw new Error('Invalid actingUserId');
    return d;
  })
  .handler(async ({ data }) => {
    // Only admins can delete a dog
    const actor = await prisma.dogUser.findUnique({
      where: {
        userId_dogId: { userId: data.actingUserId, dogId: data.dogId },
      },
    });
    if (!actor || actor.role !== 'ADMIN') {
      throw new Error('Only admins can delete a dog');
    }

    // Delete all entries, memberships, and the dog itself atomically
    await prisma.$transaction([
      prisma.entry.deleteMany({ where: { dogId: data.dogId } }),
      prisma.dogUser.deleteMany({ where: { dogId: data.dogId } }),
      prisma.dog.delete({ where: { id: data.dogId } }),
    ]);
  });

export const updateMemberRole = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: unknown) =>
      data as {
        dogId: string;
        targetUserId: number;
        role: 'ADMIN' | 'MEMBER';
        actingUserId: number;
      },
  )
  .handler(async ({ data }) => {
    // Only admins can change roles
    const actor = await prisma.dogUser.findUnique({
      where: {
        userId_dogId: { userId: data.actingUserId, dogId: data.dogId },
      },
    });
    if (!actor || actor.role !== 'ADMIN') {
      throw new Error('Only admins can change roles');
    }

    // Prevent downgrading the last admin
    if (data.role === 'MEMBER') {
      const adminCount = await prisma.dogUser.count({
        where: { dogId: data.dogId, role: 'ADMIN' },
      });
      if (adminCount <= 1) {
        throw new Error('Cannot downgrade the last admin. Assign another admin first.');
      }
    }

    return await prisma.dogUser.update({
      where: {
        userId_dogId: { userId: data.targetUserId, dogId: data.dogId },
      },
      data: { role: data.role },
    });
  });

export const createDogInvite = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => data as { dogId: string; email: string; actingUserId: number })
  .handler(async ({ data }) => {
    // Only admins can create invites
    const actor = await prisma.dogUser.findUnique({
      where: {
        userId_dogId: { userId: data.actingUserId, dogId: data.dogId },
      },
    });
    if (!actor || actor.role !== 'ADMIN') {
      throw new Error('Only admins can create invites');
    }

    const email = data.email.trim().toLowerCase();
    if (!email) throw new Error('Email is required');

    // Generate an 8-digit code
    const code = String(randomInt(10000000, 100000000));
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    return await prisma.dogInvite.create({
      data: { dogId: data.dogId, email, code, expiresAt },
    });
  });

export const joinDogWithInvite = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => data as { code: string; userId: number })
  .handler(async ({ data }) => {
    const code = data.code.trim();

    // Find the invite
    const invite = await prisma.dogInvite.findUnique({ where: { code } });
    if (!invite) {
      throw new Error('Invalid invite code');
    }

    // Check if expired
    if (invite.expiresAt < new Date()) {
      throw new Error('This invite code has expired');
    }

    // Check if already used
    if (invite.usedAt != null) {
      throw new Error('This invite code has already been used');
    }

    // Get the user's email
    const user = await prisma.user.findUnique({ where: { id: data.userId } });
    if (!user) {
      throw new Error('User not found');
    }

    // Check email match (case-insensitive)
    if (!user.email || user.email.toLowerCase() !== invite.email.toLowerCase()) {
      throw new Error('This invite was sent to a different email address');
    }

    // Add user to dog as MEMBER and mark invite as used (atomically)
    return await prisma.$transaction(async (tx) => {
      await tx.dogInvite.update({
        where: { id: invite.id },
        data: { usedAt: new Date() },
      });

      await tx.dogUser.upsert({
        where: { userId_dogId: { userId: data.userId, dogId: invite.dogId } },
        create: { userId: data.userId, dogId: invite.dogId, role: 'MEMBER' },
        update: {},
      });

      return { dogId: invite.dogId };
    });
  });
