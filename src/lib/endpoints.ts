// lib/endpoints.ts
export const API_PREFIX = "/api";

export const EP = {
  // ---------- auth
  login:         () => `${API_PREFIX}/auth/login`,
  logout:        () => `${API_PREFIX}/auth/logout`,
  profile:       () => `${API_PREFIX}/auth/profile`,
  register:      () => `${API_PREFIX}/auth/register`,

  // ---------- users
  users:         () => `${API_PREFIX}/users`,
  user:          (id: number | string) => `${API_PREFIX}/users/${id}`,

  // ---------- patients
  patients:      () => `${API_PREFIX}/patients`,
  patient:       (id: number | string) => `${API_PREFIX}/patients/${id}`,
  patientServices:(patientId: number | string) => `${API_PREFIX}/patients/${patientId}/services`,
  patientPayments:(patientId: number | string) => `${API_PREFIX}/patients/${patientId}/payments`,

  // ---------- patients.medical-records
  medicalRecordsOfPatient: (patientId: number | string) =>
    `${API_PREFIX}/patients/${patientId}/medical-records`,
  medicalRecordOfPatient: (patientId: number | string, medicalRecordId: number | string) =>
    `${API_PREFIX}/patients/${patientId}/medical-records/${medicalRecordId}`,

  // ---------- medical-records.records  (list/create under MR)
  recordsOfMR:   (medicalRecordId: number | string) =>
    `${API_PREFIX}/medical-records/${medicalRecordId}/records`,

  // ---------- records (detail/update/delete by id)
  record:        (id: number | string) => `${API_PREFIX}/records/${id}`,

  // ---------- medical-records.services (performed services)
  servicesOfMR:  (medicalRecordId: number | string) =>
    `${API_PREFIX}/medical-records/${medicalRecordId}/services`,
  // (if you later expose /services/{id}, add: service: (id) => `${API_PREFIX}/services/${id}`)

  // ---------- service-items (catalog)
  serviceItems:  () => `${API_PREFIX}/service-items`,
  serviceItem:   (id: number | string) => `${API_PREFIX}/service-items/${id}`,

  // ---------- medicines
  medicines:     () => `${API_PREFIX}/medicines`,
  medicine:      (id: number | string) => `${API_PREFIX}/medicines/${id}`,
  adjustStock:   (id: number | string) => `${API_PREFIX}/medicines/${id}/adjust-stock`,

  // ---------- medical-records.prescriptions
  prescriptionsOfMR: (medicalRecordId: number | string) =>
    `${API_PREFIX}/medical-records/${medicalRecordId}/prescriptions`,

  // ---------- prescriptions (detail/update/delete)
  prescription:  (id: number | string) => `${API_PREFIX}/prescriptions/${id}`,

  // ---------- prescriptions.items (list/create under prescription)
  prescriptionItemsOfRx: (prescriptionId: number | string) =>
    `${API_PREFIX}/prescriptions/${prescriptionId}/items`,

  // ---------- prescription-items (detail/update/delete)
  prescriptionItem: (id: number | string) => `${API_PREFIX}/prescription-items/${id}`,

  // ---------- medical-records.payments
  paymentsOfMR:  (medicalRecordId: number | string) =>
    `${API_PREFIX}/medical-records/${medicalRecordId}/payments`,

  // ---------- payments (detail/update/delete)
  payment:       (id: number | string) => `${API_PREFIX}/payments/${id}`,

  // ---------- payments.items (list/create under payment)
  paymentItemsOfPayment: (paymentId: number | string) =>
    `${API_PREFIX}/payments/${paymentId}/items`,

  // ---------- payment-items (detail/update/delete)
  paymentItem:   (id: number | string) => `${API_PREFIX}/payment-items/${id}`,
};