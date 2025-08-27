// lib/crud.ts
import { apiFetch } from "./api";
import { EP } from "./endpoints";

// ---------- users
export const createUser = (json: Record<string, any>) =>
  apiFetch(EP.users(), { method: "POST", json });
export const updateUser = (id: number, json: Record<string, any>) =>
  apiFetch(EP.user(id), { method: "PATCH", json });
export const deleteUser = (id: number) =>
  apiFetch<void>(EP.user(id), { method: "DELETE" });

// ---------- patients
export const createPatient = (json: Record<string, any>) =>
  apiFetch(EP.patients(), { method: "POST", json });
export const updatePatient = (id: number, json: Record<string, any>) =>
  apiFetch(EP.patient(id), { method: "PATCH", json });
export const deletePatient = (id: number) =>
  apiFetch<void>(EP.patient(id), { method: "DELETE" });

// ---------- medical records (under patient)
export const createMedicalRecord = (patientId: number, json: Record<string, any>) =>
  apiFetch(EP.medicalRecordsOfPatient(patientId), { method: "POST", json });
// (no PATCH/DELETE endpoint shown for a single MR)

// ---------- records (SOAP): create under MR, mutate by id
export const createRecordNote = (medicalRecordId: number, json: { content: string; type?: string }) =>
  apiFetch(EP.recordsOfMR(medicalRecordId), { method: "POST", json });
export const updateRecordNote = (id: number, json: Partial<{ content: string; type: string }>) =>
  apiFetch(EP.record(id), { method: "PATCH", json });
export const deleteRecordNote = (id: number) =>
  apiFetch<void>(EP.record(id), { method: "DELETE" });

// ---------- performed services under MR
export const createService = (medicalRecordId: number, json: { name: string; status?: string }) =>
  apiFetch(EP.servicesOfMR(medicalRecordId), { method: "POST", json });
// (no update/delete endpoints for performed services in Swagger)

// ---------- service items (catalog)
export const createServiceItem = (json: Record<string, any>) =>
  apiFetch(EP.serviceItems(), { method: "POST", json });
export const updateServiceItem = (id: number, json: Record<string, any>) =>
  apiFetch(EP.serviceItem(id), { method: "PATCH", json });
export const deleteServiceItem = (id: number) =>
  apiFetch<void>(EP.serviceItem(id), { method: "DELETE" });

// ---------- medicines
export const createMedicine = (json: Record<string, any>) =>
  apiFetch(EP.medicines(), { method: "POST", json });
export const updateMedicine = (id: number, json: Record<string, any>) =>
  apiFetch(EP.medicine(id), { method: "PATCH", json });
export const deleteMedicine = (id: number) =>
  apiFetch<void>(EP.medicine(id), { method: "DELETE" });
export const adjustMedicineStock = (id: number, json: { delta: number; reason?: string }) =>
  apiFetch(EP.adjustStock(id), { method: "POST", json });

// ---------- prescriptions
export const createPrescription = (medicalRecordId: number, json: Record<string, any>) =>
  apiFetch(EP.prescriptionsOfMR(medicalRecordId), { method: "POST", json });
export const updatePrescription = (id: number, json: Record<string, any>) =>
  apiFetch(EP.prescription(id), { method: "PATCH", json });
export const deletePrescription = (id: number) =>
  apiFetch<void>(EP.prescription(id), { method: "DELETE" });

// prescription items
export const createPrescriptionItem = (prescriptionId: number, json: Record<string, any>) =>
  apiFetch(EP.prescriptionItemsOfRx(prescriptionId), { method: "POST", json });
export const updatePrescriptionItem = (id: number, json: Record<string, any>) =>
  apiFetch(EP.prescriptionItem(id), { method: "PATCH", json });
export const deletePrescriptionItem = (id: number) =>
  apiFetch<void>(EP.prescriptionItem(id), { method: "DELETE" });

// ---------- payments
export const createPayment = (medicalRecordId: number, json: Record<string, any>) =>
  apiFetch(EP.paymentsOfMR(medicalRecordId), { method: "POST", json });
export const updatePayment = (id: number, json: Record<string, any>) =>
  apiFetch(EP.payment(id), { method: "PATCH", json });
export const deletePayment = (id: number) =>
  apiFetch<void>(EP.payment(id), { method: "DELETE" });

// payment items
export const createPaymentItem = (paymentId: number, json: Record<string, any>) =>
  apiFetch(EP.paymentItemsOfPayment(paymentId), { method: "POST", json });
export const updatePaymentItem = (id: number, json: Record<string, any>) =>
  apiFetch(EP.paymentItem(id), { method: "PATCH", json });
export const deletePaymentItem = (id: number) =>
  apiFetch<void>(EP.paymentItem(id), { method: "DELETE" });
