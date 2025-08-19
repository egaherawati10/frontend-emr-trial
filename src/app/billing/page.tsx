"use client";

import Navbar from "@/components/NavBar";
import PatientPayment from "@/components/PatientPayment";
import PaymentDetails from "@/components/PaymentDetails";
import PaymentMethod from "@/components/PaymentMethod";
import { patientProfiles } from "@/lib/mockPatientProfile";
import { mockPatientWithUser } from "@/lib/mockPatientWithUser";
import { payments } from "@/lib/mockPayment";
import { paymentItems } from "@/lib/mockPaymentItem";

export default function BillingPage() {
  const patient = mockPatientWithUser[0];
  // const patientProfile = patientProfiles.find((p) => p.id === patient.id);

  // // Get all payments for this patient
  // const patientPayments = payments.filter((p) => p.patientId === patient.id);

  // // Take the latest payment (assume ordered by paymentDate descending)
  // // const latestPayment = patientPayments.sort(
  // //   (a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime()
  // // )[0];

  return (
    <div className="min-h-screen bg-gradient-to-r from-green-50 to-white text-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-50">
        <Navbar />
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {/* Patient Info */}
        <section>
          <PatientPayment />
        </section>

        {/* Payment Items Table */}
        <section>
          <PaymentDetails
            patientId={patient.id}
            payments={payments}
            paymentItems={paymentItems}
          />
        </section>

        {/* Payment Method */}
        <section>
          <PaymentMethod />
        </section>
      </main>
    </div>
  );
}