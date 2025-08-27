// rbac/capabilities.ts

export type Role =
  | 'guest'
  | 'admin'
  | 'doctor'
  | 'pharmacist'
  | 'cashier'
  | 'patient'
  | 'registration_clerk';

export type Resource =
  | 'Auth'         // meta (login/register/logout UI)
  | 'Profile'      // meta (current user)
  | 'Patient'
  | 'MedicalRecord'
  | 'Record'
  | 'Prescription'
  | 'PrescriptionItem'
  | 'Medicine'
  | 'Service'
  | 'ServiceOnServiceItem'
  | 'ServiceItem'
  | 'Payment'
  | 'PaymentItem';

export type Action = 'read' | 'create' | 'update' | 'delete';

// Map every role -> (optionally) actions per resource
type CapabilityMatrix = Record<Role, Partial<Record<Resource, Action[]>>>;

const AUTHENTICATED_BASE: Partial<Record<Resource, Action[]>> = {
  Auth: ['read'],
  Profile: ['read', 'update'],
};

// Helper to *force* the object to be a CapabilityMatrix (avoids union inference)
const defineCaps = <M extends CapabilityMatrix>(m: M): CapabilityMatrix => m;

export const CAPABILITIES = defineCaps({
  guest: {
    Auth: ['read', 'create'], // can view login/register and submit those forms
  },

  admin: {
    ...AUTHENTICATED_BASE,
    Patient: ['read','create','update','delete'],
    MedicalRecord: ['read','create','update','delete'],
    Record: ['read','create','update','delete'],
    Prescription: ['read','create','update','delete'],
    PrescriptionItem: ['read','create','update','delete'],
    Medicine: ['read','create','update','delete'],
    Service: ['read','create','update','delete'],
    ServiceOnServiceItem: ['read','create','update','delete'],
    ServiceItem: ['read','create','update','delete'],
    Payment: ['read','create','update','delete'],
    PaymentItem: ['read','create','update','delete'],
  },

  doctor: {
    ...AUTHENTICATED_BASE,
    Patient: ['read'],
    MedicalRecord: ['read','update'],
    Record: ['read','create','update','delete'],
    Prescription: ['read','create','update','delete'],
    PrescriptionItem: ['read','create','update','delete'],
    Service: ['read','create','update','delete'],
    ServiceOnServiceItem: ['read','create','update','delete'],
    Medicine: ['read'],
    ServiceItem: ['read'],
    Payment: ['read','create','update'],
    PaymentItem: ['read','update'],
  },

  pharmacist: {
    ...AUTHENTICATED_BASE,
    Patient: ['read'],
    MedicalRecord: ['read'],
    Prescription: ['read','create','update','delete'],
    PrescriptionItem: ['read','create','update','delete'],
    Medicine: ['read','create','update','delete'],
    Payment: ['read'],
    PaymentItem: ['read'],
  },

  cashier: {
    ...AUTHENTICATED_BASE,
    Patient: ['read'],
    MedicalRecord: ['read'],
    Payment: ['read','create','update'],
    PaymentItem: ['read','create','update','delete'],
    Service: ['read','update'],
    ServiceItem: ['read'],
    ServiceOnServiceItem: ['read','create','update','delete'],
    Prescription: ['read','update'],
    PrescriptionItem: ['read','create','update','delete'],
    Medicine: ['read'],
  },

  registration_clerk: {
    ...AUTHENTICATED_BASE,
    Patient: ['read','create','update','delete'],
    MedicalRecord: ['read','create','update','delete'],
  },

  patient: {
    ...AUTHENTICATED_BASE,
    Patient: ['read'],        // own (enforce ownership on backend)
    MedicalRecord: ['read'],  // own
    Prescription: ['read'],   // own
    Service: ['read'],        // own
    Payment: ['read'],        // own
  },
} as const);

// ---- helpers ----

const normalizeRole = (role: Role | undefined | null): Role => role ?? 'guest';

export function canDo(
  role: Role | undefined | null,
  resource: Resource,
  action: Action
): boolean {
  const allowed = CAPABILITIES[normalizeRole(role)][resource] ?? [];
  return allowed.includes(action);
}

export function canAny(
  role: Role | undefined | null,
  resource: Resource,
  actions: readonly Action[]
): boolean {
  const allowed = CAPABILITIES[normalizeRole(role)][resource] ?? [];
  return actions.some(a => allowed.includes(a));
}

export function canAll(
  role: Role | undefined | null,
  resource: Resource,
  actions: readonly Action[]
): boolean {
  const allowed = CAPABILITIES[normalizeRole(role)][resource] ?? [];
  return actions.every(a => allowed.includes(a));
}