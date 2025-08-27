"use client";

import { useState } from "react";

type Props = {
  medicalRecordId: number | string;
  onSaved?: (record: any) => void;
};

export default function SOAPForm({ medicalRecordId, onSaved }: Props) {
  const [form, setForm] = useState({
    subjective: "",
    objective: "",
    assessment: "",
    plan: "", // UI name; will map to 'planning' for the API
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setLoading(true);

    try {
      // Map UI fields -> API DTO
      const payload = {
        subjective: form.subjective,
        objective: form.objective,
        assessment: form.assessment,
        planning: form.plan, // <-- important: backend expects 'planning'
      };

      const res = await fetch(
        `/api/medical-records/${encodeURIComponent(
          String(medicalRecordId)
        )}/records`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
          cache: "no-store",
        }
      );

      if (!res.ok) {
        // Try to read error message from backend
        let message = `Failed to save (HTTP ${res.status})`;
        try {
          const j = await res.json();
          if (j?.message) message = Array.isArray(j.message) ? j.message.join(", ") : j.message;
        } catch {
          /* ignore parse errors */
        }
        throw new Error(message);
      }

      const data = await res.json().catch(() => ({}));
      onSaved?.(data);

      // Reset or keep filled—your call
      setForm({ subjective: "", objective: "", assessment: "", plan: "" });
    } catch (e: any) {
      setErr(e?.message ?? "Failed to save");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-2xl shadow-lg">
      <h1 className="text-2xl font-bold text-green-900 mb-6 text-center">
        SOAP Note
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Subjective */}
        <div>
          <label className="block text-sm font-medium text-green-900 mb-1">
            Subjective (Patient’s Complaints & History)
          </label>
          <textarea
            name="subjective"
            value={form.subjective}
            onChange={handleChange}
            required
            rows={3}
            className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-900 focus:outline-none"
            placeholder="E.g. Patient complains of headache since yesterday..."
          />
        </div>

        {/* Objective */}
        <div>
          <label className="block text-sm font-medium text-green-900 mb-1">
            Objective (Examination Findings)
          </label>
          <textarea
            name="objective"
            value={form.objective}
            onChange={handleChange}
            required
            rows={3}
            className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-900 focus:outline-none"
            placeholder="E.g. Blood pressure: 120/80, Temperature: 37.5°C..."
          />
        </div>

        {/* Assessment */}
        <div>
          <label className="block text-sm font-medium text-green-900 mb-1">
            Assessment (Diagnosis / Impression)
          </label>
          <textarea
            name="assessment"
            value={form.assessment}
            onChange={handleChange}
            required
            rows={3}
            className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-900 focus:outline-none"
            placeholder="E.g. Tension headache, rule out migraine..."
          />
        </div>

        {/* Plan -> planning */}
        <div>
          <label className="block text-sm font-medium text-green-900 mb-1">
            Plan (Treatment / Follow-up)
          </label>
          <textarea
            name="plan"
            value={form.plan}
            onChange={handleChange}
            required
            rows={3}
            className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-900 focus:outline-none"
            placeholder="E.g. Prescribed paracetamol, follow-up in 3 days..."
          />
        </div>

        {err && (
          <p className="text-red-600 text-sm">
            {err}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-900 text-white py-2 rounded-xl hover:bg-green-800 transition-colors disabled:opacity-70"
        >
          {loading ? "Saving..." : "Save SOAP Note"}
        </button>
      </form>
    </div>
  );
}