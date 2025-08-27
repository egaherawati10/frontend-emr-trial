// // "use client";

// // import Navbar from "@/components/NavBarUI";
// // import PatientProfile from "@/components/PatientProfile";
// // import ServiceTable from "@/components/tables/ServiceTable";
// // import { patientProfiles } from "@/lib/mockPatientProfile";
// // import { mockPatientWithUser } from "@/lib/mockPatientWithUser";

// // export default function ServicePage() {
// //   const patient = mockPatientWithUser[0];
// //   const patientProfile = patientProfiles.find((p) => p.id === patient.id);

// //   return (
// //     <div className="min-h-screen bg-gradient-to-r from-green-50 to-white text-gray-900">
// //       {/* Header */}
// //       <header>
// //         <Navbar />
// //       </header>

// //       {/* Main */}
// //       <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
// //         {/* Patient Info */}
// //         <section>
// //           <PatientProfile />
// //         </section>

// //         {/* Services Table */}
// //         <section className="bg-white p-6 rounded-xl shadow-md border">
// //           <h2 className="text-lg font-semibold text-green-900 mb-4">
// //             Service Transactions
// //           </h2>
// //           <ServiceTable />
// //         </section>

// //         {/* Action */}
// //         <section className="bg-white p-6 rounded-xl shadow-md border">
// //           <h2 className="text-lg font-semibold text-green-900 mb-4">
// //             Service Action
// //           </h2>
// //           <p className="text-sm text-gray-600 mb-4">
// //             Please confirm the services have been provided to the patient.
// //           </p>
// //           <div className="flex justify-end">
// //             <button className="bg-green-900 text-white px-6 py-2 rounded-lg hover:bg-green-800 shadow-md">
// //               Confirm Services
// //             </button>
// //           </div>
// //         </section>
// //       </main>
// //     </div>
// //   );
// // }

// // patient/[id]/services/page.tsx
// "use client";

// import Navbar from "@/components/NavBarUI";
// import PatientProfile from "@/components/PatientProfile";
// import ServiceTable from "@/components/tables/ServiceTable";
// import { useParams, useRouter } from "next/navigation";
// import { useLatestMedicalRecord, useServiceItems, useMe } from "@/lib/hooks";
// import { post } from "@/lib/api";
// import { toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// export default function ServicePage() {
//   const params = useParams<{ id: string }>();
//   const router = useRouter();
//   const patientId = Number(params.id);

//   const { data: me } = useMe(); // current user / doctor
//   const { data: serviceItems, isLoading: loadingServiceItems } = useServiceItems();
//   const { data: records, isLoading: loadingMR } = useLatestMedicalRecord(patientId);

//   const latestMR = records?.[0];

//   async function handleConfirm(items: { serviceItemId: number; quantity: number; unitPrice: number }[]) {
//     if (!latestMR) {
//       toast.error("No medical record found for this patient.");
//       return;
//     }
//     if (!me?.id) {
//       toast.error("You must be logged in.");
//       return;
//     }
//     if (!items.length) {
//       toast.warn("Please add at least one service.");
//       return;
//     }

//     try {
//       // Choose ONE contract based on your backend.
//       // A) Nested route: POST /api/medical-records/{mrId}/services
//       //    Body carries items to create in ServiceOnServiceItem
//       const body = {
//         doctorId: me.id,
//         patientId,
//         serviceItems: items.map((i) => ({
//           serviceItemId: i.serviceItemId,
//           quantity: i.quantity,
//           unitPrice: i.unitPrice,
//         })),
//       };
//       await post(`/api/medical-records/${latestMR.id}/services`, body);

//       toast.success("Services saved");
//       router.refresh(); // revalidate data on the page
//     } catch (err: any) {
//       console.error(err);
//       toast.error(err?.message || "Failed to save services");
//     }
//   }

//   const loading = loadingServiceItems || loadingMR;

//   return (
//     <div className="min-h-screen bg-gradient-to-r from-green-50 to-white text-gray-900">
//       <header>
//         <Navbar />
//       </header>

//       <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
//         {/* Patient Info (mock or real—your component) */}
//         <section>
//           <PatientProfile />
//         </section>

//         {/* Services Table */}
//         <section className="bg-white p-6 rounded-xl shadow-md border">
//           <h2 className="text-lg font-semibold text-green-900 mb-4">
//             Service Transactions
//           </h2>
//           {loading ? (
//             <div className="py-10 text-center">Loading...</div>
//           ) : (
//             <ServiceTable
//               serviceItems={serviceItems ?? []}
//               onConfirm={handleConfirm}
//             />
//           )}
//           <p className="text-xs text-gray-500 mt-3">
//             MR: {latestMR ? `#${latestMR.id} on ${new Date(latestMR.visitDate).toLocaleString()}` : "-"}
//           </p>
//         </section>
//       </main>
//     </div>
//   );
// }