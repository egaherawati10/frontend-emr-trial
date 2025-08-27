export interface Patient {
  id: number;
  patientId: number;
  doctorId: number;
  clerkId: number;
  visitDate: Date;
  diagnosis: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}