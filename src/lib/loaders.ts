// lib/loaders.ts
import { apiFetch } from "./api";
import { EP } from "./endpoints";

// --- minimal types; extend to your DTOs
export type Patient = { id: number; name: string };
export type MedicalRecord = { id: number; patientId: number; summary?: string | null; createdAt?: string };
export type RecordNote = { id: number; medicalRecordId: number; type?: string | null; content: string };
export type ServicePerformed = { id: number; medicalRecordId: number; name: string; status?: string | null };
export type Prescription = { id: number; medicalRecordId: number; status: string; notes?: string | null };
export type PrescriptionItem = { id: number; prescriptionId: number; medicineId: number; dosage?: string; quantity: number; price?: string | number };
export type Payment = { id: number; medicalRecordId: number; status: string; total?: string | number };
export type PaymentItem = { id: number; paymentId: number; kind: string; refId: number; amount: string | number };
export type ServiceItem = { id: number; name: string; price?: string | number };
export type Medicine = { id: number; name: string };

export const getPatient = (id: number | string) =>
  apiFetch<Patient>(EP.patient(id));
export const listPatients = () =>
  apiFetch<Patient[]>(EP.patients());

export const listMedicalRecords = (patientId: number | string) =>
  apiFetch<MedicalRecord[]>(EP.medicalRecordsOfPatient(patientId));
export const getMedicalRecord = (patientId: number | string, mrid: number | string) =>
  apiFetch<MedicalRecord>(EP.medicalRecordOfPatient(patientId, mrid));

// Records (SOAP)
export const listRecordNotes = (mrid: number | string) =>
  apiFetch<RecordNote[]>(EP.recordsOfMR(mrid));
export const getRecordNote = (id: number | string) =>
  apiFetch<RecordNote>(EP.record(id));

// Performed services under MR (list only in your Swagger)
export const listServices = (mrid: number | string) =>
  apiFetch<ServicePerformed[]>(EP.servicesOfMR(mrid));

// Prescriptions
export const listPrescriptions = (mrid: number | string) =>
  apiFetch<Prescription[]>(EP.prescriptionsOfMR(mrid));
export const getPrescription = (id: number | string) =>
  apiFetch<Prescription>(EP.prescription(id));
export const listPrescriptionItems = (prescriptionId: number | string) =>
  apiFetch<PrescriptionItem[]>(EP.prescriptionItemsOfRx(prescriptionId));
export const getPrescriptionItem = (id: number | string) =>
  apiFetch<PrescriptionItem>(EP.prescriptionItem(id));

// Payments
export const listPayments = (mrid: number | string) =>
  apiFetch<Payment[]>(EP.paymentsOfMR(mrid));
export const getPayment = (id: number | string) =>
  apiFetch<Payment>(EP.payment(id));
export const listPaymentItems = (paymentId: number | string) =>
  apiFetch<PaymentItem[]>(EP.paymentItemsOfPayment(paymentId));
export const getPaymentItem = (id: number | string) =>
  apiFetch<PaymentItem>(EP.paymentItem(id));

// Patient aggregates
export const listPatientServices = (patientId: number | string) =>
  apiFetch<ServicePerformed[]>(EP.patientServices(patientId));
export const listPatientPayments = (patientId: number | string) =>
  apiFetch<Payment[]>(EP.patientPayments(patientId));

// Catalogs
export const listServiceItems = () => apiFetch<ServiceItem[]>(EP.serviceItems());
export const getServiceItem = (id: number | string) => apiFetch<ServiceItem>(EP.serviceItem(id));
export const listMedicines = () => apiFetch<Medicine[]>(EP.medicines());
export const getMedicine = (id: number | string) => apiFetch<Medicine>(EP.medicine(id));