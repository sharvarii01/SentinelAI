import { prisma } from '../db';

export class StaffService {
  async getAllStaff() {
    const staff = await prisma.staffMember.findMany({
      orderBy: { name: 'asc' },
    });
    return staff;
  }

  async getShifts() {
    const shifts = await prisma.shift.findMany({
      orderBy: { id: 'asc' },
    });
    return shifts;
  }

  async getCurrentShift() {
    const shift = await prisma.shift.findFirst({
      where: { status: 'Active' },
    });
    return shift;
  }
}

export const staffService = new StaffService();
