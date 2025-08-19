// import Navbar from "@/components/NavBar";
// import HomeClient from "./HomeClient";

// export default async function Home() {

//   return (
//     <>
//     <main>
//       <div>
//         <Navbar />
//       </div>
//     </main>
//     <section>
//       <div>
//         {/* <HomeClient /> */}
//       </div>
//     </section>
//     </>
//   )
// }

"use client";

import Navbar from "@/components/NavBar";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <div className="font-sans">
      {/* Header */}
      <header className="sticky top-0">
        {/* <h1 className="text-2xl font-bold">Her Hospital</h1>
        <nav className="space-x-2">
          {[
            { name: "Home", href: "#" },
            { name: "Services", href: "#services" },
            { name: "Doctors", href: "#doctors" },
            { name: "Contact", href: "#contact" },
          ].map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="px-3 py-2 rounded-md hover:bg-green-900 hover:text-white transition"
            >
              {link.name}
            </a>
          ))}
        </nav> */}
        <Navbar />
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-50 to-white text-center py-20">
        <h2 className="text-4xl font-bold mb-4 text-green-900">
          Welcome to Her Hospital
        </h2>
        <p className="text-lg mb-6 text-gray-700">
          Your health is our priority. We provide trusted care with modern
          facilities.
        </p>
        <Button className="bg-green-700 hover:bg-green-900 text-white px-6 py-3 rounded-lg">
          Book Appointment
        </Button>
      </section>

      {/* About Section */}
      <section id="about" className="p-8 max-w-4xl mx-auto text-center">
        <h3 className="text-2xl font-semibold mb-4 text-green-900">About Us</h3>
        <p className="text-gray-700">
          Her Hospital is dedicated to providing world-class healthcare
          services. Our experienced doctors and compassionate staff ensure that
          every patient receives the best treatment and care.
        </p>
      </section>

      {/* Services */}
      <section id="services" className="bg-gray-50 py-12">
        <h3 className="text-2xl font-semibold text-center mb-8 text-green-900">
          Our Services
        </h3>
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto px-4">
          {[
            "Pharmacy",
            "Emergency",
            "Outpatient",
            "Laboratory",
            "Radiology",
            "Inpatient",
          ].map((service) => (
            <div
              key={service}
              className="p-6 bg-white shadow-md rounded-xl text-center hover:shadow-lg transition"
            >
              <h4 className="font-bold text-lg mb-2">{service}</h4>
              <p className="text-gray-600">
                High-quality {service.toLowerCase()} services for our patients.
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Doctors */}
      <section id="doctors" className="py-12 max-w-6xl mx-auto px-4">
        <h3 className="text-2xl font-semibold text-center mb-8 text-green-900">
          Our Doctors
        </h3>
        <div className="grid md:grid-cols-3 gap-6">
          {["Dr. Sarah Johnson", "Dr. Michael Smith", "Dr. Emily Brown"].map(
            (doc) => (
              <div
                key={doc}
                className="p-6 bg-white shadow-md rounded-xl text-center hover:shadow-lg transition"
              >
                <div className="w-24 h-24 bg-green-200 rounded-full mx-auto mb-4"></div>
                <h4 className="font-bold">{doc}</h4>
                <p className="text-gray-600">Specialist</p>
              </div>
            )
          )}
        </div>
      </section>

      {/* Contact */}
      <section
        id="contact"
        className="bg-green-700 text-white py-12 text-center"
      >
        <h3 className="text-2xl font-semibold mb-4">Contact Us</h3>
        <p className="mb-1">Jl. Sehat No. 123, Jakarta</p>
        <p className="mb-1">(021) 123-4567</p>
        <p>contact@herhospital.com</p>
      </section>

      {/* Footer */}
      <footer className="bg-green-950 text-white text-center py-4">
        © {new Date().getFullYear()} Her Hospital. All Rights Reserved.
      </footer>
    </div>
  );
}