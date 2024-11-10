import { prisma } from '../data';
import type { Member, MemberCreateInput, MemberUpdateInput } from '../types/member';

const MEMBER_SELECT = {
  id: true,
  name: true,
  email: true,
  birthdate: true,
};
export const getAll = async (): Promise<Member[]> => {
  return prisma.memeber.findMany({
    select: MEMBER_SELECT,
  });
};

export const getById = async (id: number): Promise<Member> => {
  const member = await prisma.memeber.findUnique({
    where: {
      id,
    },
  });

  if (!member) {
    throw new Error('No member with this id exists');
  }

  return member;
};

export const create = async (Member: MemberCreateInput): Promise<Member> => {
  return prisma.memeber.create({
    data: Member,
  });
};

export const updateById = async (
  id: number, changes: MemberUpdateInput): Promise<Member> => {
  return prisma.memeber.update({
    where: {
      id,
    },
    data: changes,
  });
};

export const deleteById = async (id: number): Promise<void> => {
  await prisma.memeber.delete({
    where: {
      id,
    },
  });
};
