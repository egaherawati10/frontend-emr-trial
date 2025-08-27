"use client";

import { useState } from "react";
import { patientProfiles } from "@/lib/mockPatientProfile";
import { mockPatientWithUser } from "@/lib/mockPatientWithUser";

// Components
import PaymentMethod from "@/components/PaymentMethod";
import PaymentDetails from "@/components/tables/PaymentDetails";
import { payments } from "@/lib/mockPayment";
import { paymentItems } from "@/lib/mockPaymentItem";
import DrugTable from "@/components/tables/DrugTable";

export default function PatientVisitPage() {
  const [activeTab, setActiveTab] = useState<"service" | "pharmacy" | "billing">(
    "service"
  );

  const patient = mockPatientWithUser[0];
  const patientProfile = patientProfiles.find((p) => p.id === patient.id);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="bg-green-900 text-white py-6 shadow-md">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-2xl font-bold">💚 Her Hospital</h1>
          <p className="text-sm text-gray-200">Patient Visit Workflow</p>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* Patient Info */}
        <section className="bg-white p-6 rounded-xl shadow-md border">
          <h2 className="text-lg font-semibold text-green-900 mb-4">
            Patient Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Name</p>
              <p className="font-medium">{patient.user.name}</p>
            </div>
            <div>
              <p className="text-gray-500">Patient ID</p>
              <p className="font-medium">
                PT-{String(patient.id).padStart(6, "0")}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Gender</p>
              <p className="font-medium">{patientProfile?.gender}</p>
            </div>
            <div>
              <p className="text-gray-500">Date of Birth</p>
              <p className="font-medium">
                {new Date(patientProfile?.dob ?? "").toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Phone</p>
              <p className="font-medium">{patientProfile?.phone}</p>
            </div>
            <div>
              <p className="text-gray-500">Address</p>
              <p className="font-medium">{patientProfile?.address}</p>
            </div>
          </div>
        </section>

        {/* Tabs */}
        <div className="flex space-x-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("service")}
            className={`px-4 py-2 font-medium ${
              activeTab === "service"
                ? "border-b-2 border-green-900 text-green-900"
                : "text-gray-500 hover:text-green-900"
            }`}
          >
            Services
          </button>
          <button
            onClick={() => setActiveTab("pharmacy")}
            className={`px-4 py-2 font-medium ${
              activeTab === "pharmacy"
                ? "border-b-2 border-green-900 text-green-900"
                : "text-gray-500 hover:text-green-900"
            }`}
          >
            Pharmacy
          </button>
          <button
            onClick={() => setActiveTab("billing")}
            className={`px-4 py-2 font-medium ${
              activeTab === "billing"
                ? "border-b-2 border-green-900 text-green-900"
                : "text-gray-500 hover:text-green-900"
            }`}
          >
            Billing
          </button>
        </div>

        {/* Tab Content */}
        <section className="bg-white p-6 rounded-xl shadow-md border">
          {activeTab === "service" && (
            <>
              <h2 className="text-lg font-semibold text-green-900 mb-4">
                Medical Services
              </h2>
              {/* <ServiceTable /> */}
              <div className="flex justify-end mt-4">
                <button
                  onClick={() => setActiveTab("pharmacy")}
                  className="bg-green-900 text-white px-6 py-2 rounded-lg hover:bg-green-800 shadow-md"
                >
                  → Next: Pharmacy
                </button>
              </div>
            </>
          )}

          {activeTab === "pharmacy" && (
            <>
              <h2 className="text-lg font-semibold text-green-900 mb-4">
                Pharmacy Orders
              </h2>
              {/* <DrugTable /> */}
              <div className="flex justify-between mt-4">
                <button
                  onClick={() => setActiveTab("service")}
                  className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300"
                >
                  ← Back to Services
                </button>
                <button
                  onClick={() => setActiveTab("billing")}
                  className="bg-green-900 text-white px-6 py-2 rounded-lg hover:bg-green-800 shadow-md"
                >
                  → Next: Billing
                </button>
              </div>
            </>
          )}

          {activeTab === "billing" && (
            <div className="mx-auto space-y-6">
              <h2 className="text-lg font-semibold text-green-900 mb-4">
                Billing & Payments
              </h2>
              {/* <section> */}
                        <PaymentDetails
                          patientId={patient.id}
                          payments={payments}
                          paymentItems={paymentItems}
                        />
                      {/* </section> */}
              
                      {/* Payment Method */}
                      {/* <section> */}
                        <PaymentMethod />
                      {/* </section> */}
              <div className="flex justify-start mt-4">
                <button
                  onClick={() => setActiveTab("pharmacy")}
                  className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300"
                >
                  ← Back to Pharmacy
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}