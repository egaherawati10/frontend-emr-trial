"use client";

import React, { useMemo } from "react";
import useSWR from "swr";
import { AgGridReact } from "ag-grid-react";
import type { ColDef } from "ag-grid-community";

// AG Grid styles (or move to globals.css)
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

// Your existing base type
export interface Patient {
  id: number;           // this is the "record" id in your example
  patientId: number;
  doctorId: number;
  clerkId: number;
  visitDate: Date | string;
  diagnosis: string;
  notes?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  deletedAt?: Date | string;
}

// If your API also returns name from a join, use this
export interface PatientWithName extends Patient {
  name?: string;
}

interface PatientCardProps {
  // the clicked patient primary id for the nested route, e.g. /api/patients/:patientId/medical-records
  patientId: number;
  // optional heading/name if you already have it; otherwise the API rows can include name too
  title?: string;
}

// Simple fetcher for SWR
const fetcher = (url: string) =>
  fetch(url, { credentials: "include" }).then(async (r) => {
    if (!r.ok) throw new Error(await r.text().catch(() => r.statusText));
    return r.json();
  });

export function PatientCard({ patientId, title }: PatientCardProps): React.ReactElement {
  // Adjust the endpoint to match your NestJS route
  const { data, error, isLoading } = useSWR<PatientWithName[]>(
    `/api/patients/${patientId}/medical-records`,
    fetcher,
    {
      revalidateOnFocus: false,
    }
  );

  const defaultColDef = useMemo<ColDef<PatientWithName>>(
    () => ({
      sortable: true,
      filter: true,
      resizable: true,
    }),
    []
  );

  const dateFmt = (v?: string | Date) =>
    v ? new Date(v).toLocaleString() : "";

  const columnDefs = useMemo<ColDef<PatientWithName>[]>(
    () => [
      { headerName: "ID", field: "id", width: 90 },
      { headerName: "Patient ID", field: "patientId", width: 120 },
      { headerName: "Doctor ID", field: "doctorId", width: 120 },
      { headerName: "Clerk ID", field: "clerkId", width: 120 },
      {
        headerName: "Visit Date",
        field: "visitDate",
        valueFormatter: (p) => dateFmt(p.data?.visitDate),
      },
      { headerName: "Diagnosis", field: "diagnosis", flex: 1 },
      { headerName: "Notes", field: "notes", flex: 1 },
      {
        headerName: "Created At",
        field: "createdAt",
        valueFormatter: (p) => dateFmt(p.data?.createdAt),
      },
      {
        headerName: "Updated At",
        field: "updatedAt",
        valueFormatter: (p) => dateFmt(p.data?.updatedAt),
      },
    ],
    []
  );

  return (
    <div className="border grid grid-cols-1 p-4 gap-3 shadow-sm hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          {title ? `${title} – Visits` : `Patient #${patientId} – Visits`}
        </h3>
        {/* Place for actions (refresh/export/etc.) if you want later */}
      </div>

      {/* Loading / Error / Empty states */}
      {isLoading && (
        <div className="text-gray-600">Loading medical records…</div>
      )}
      {error && (
        <div className="text-red-600">
          Failed to load: {error.message || "Unknown error"}
        </div>
      )}
      {!isLoading && !error && (!data || data.length === 0) && (
        <div className="text-gray-600">No records found.</div>
      )}

      {/* Grid */}
      {!!data?.length && (
        <div className="ag-theme-alpine" style={{ width: "100%" }}>
          <AgGridReact<PatientWithName>
            rowData={data}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            pagination
            paginationPageSize={10}
            domLayout="autoHeight"
          />
        </div>
      )}
    </div>
  );
}