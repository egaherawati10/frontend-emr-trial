export interface MedicalRecord {
  // id        Int       @id @default(autoincrement())
  // patientId Int
  // doctorId  Int
  // clerkId   Int
  // visitDate DateTime
  // diagnosis String
  // notes     String?
  // createdAt DateTime  @default(now())
  // updatedAt DateTime  @updatedAt
  // deletedAt DateTime?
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