"use client";

import React, { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Patient } from "@/types/patient";
import { PatientCard } from "@/components/cards/PatientCard";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function PatientPage() {
  const [records, setRecords] = useState<Patient[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const res = await fetch("/api/patients", { credentials: "include" });
        if (!res.ok) {
          throw new Error(`Failed to load data (${res.status})`);
        }
        const data = await res.json();
        setRecords(data);
        setError(null);

        if (data.length === 0) {
          toast.info("No patients found.");
        } else {
          toast.success(`Loaded ${data.length} medical record(s).`);
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "An unexpected error occurred";
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  // one card per patientId (dedupe)
  const uniquePatients = useMemo(() => {
    const map = new Map<number, Patient>();
    for (const rec of records) {
      if (!map.has(rec.patientId)) map.set(rec.patientId, rec);
    }
    return Array.from(map.values());
  }, [records]);

  if (loading) {
    return (
      <main>
        <Navbar />
        <div className="p-4 text-lg">
          <LoadingSpinner />
        </div>
        <ToastContainer position="top-right" autoClose={3000} />
      </main>
    );
  }

  return (
    <main>
      <Navbar />
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">Clinic – Patient Records</h1>

        {error && (
          <div className="text-red-500 mb-4">
            {error}
          </div>
        )}

        {uniquePatients.length === 0 && !error ? (
          <div className="text-gray-600">No patients found.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {uniquePatients.map((p) => (
              <PatientCard
                key={p.patientId}
                patientId={p.patientId}
                title={`Patient #${p.patientId}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Toast container must be rendered once in your app */}
      <ToastContainer position="top-right" autoClose={3000} />
    </main>
  );
}