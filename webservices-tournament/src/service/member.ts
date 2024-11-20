import { hashPassword } from '../core/password';
import { prisma } from '../data';
import type { Member, MemberCreateInput, MemberUpdateInput, PublicMember } from '../types/member';
import handleDBError from './_handleDBError';

const MEMBER_SELECT = {
  id: true,
  name: true,
  email: true,
  birthdate: true,
};

const makeExposedMember = ({ id, name, email,birthdate }: Member): PublicMember => ({
  id,
  name,
  email,
  birthdate,
});

const register = async ({name,
  email,
  birthdate,
  password}:MemberCreateInput):Promise<PublicMember> => {
  try {
    const passwordHash = await hashPassword(password); // 👈 3
  
    // 👇 3
    const member = await prisma.memeber.create({
      data: {
        name,
        email,
        birthdate,
        password_hash: passwordHash,
        roles: ['user'], // 👈 4
      },
    });
  
    return makeExposedMember(member); // 👈 5
  } catch (error) {
    throw handleDBError(error); // 👈 6
  }
};

export const getAll = async (): Promise<PublicMember[]> => {
  return prisma.memeber.findMany({
    select: MEMBER_SELECT,
  });
};

export const getById = async (id: number): Promise<PublicMember> => {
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

export const updateById = async (
  id: number, changes: MemberUpdateInput): Promise<PublicMember> => {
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
