import { db } from "@/lib/db";
import { campanas, convocatorias, inscripciones } from "@/lib/db/schema";
import { count } from "drizzle-orm";

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [
    totalCampanas,
    totalConvocatorias,
    totalInscripciones,
  ] = await Promise.all([
    db.select({ count: count() }).from(campanas),
    db.select({ count: count() }).from(convocatorias),
    db.select({ count: count() }).from(inscripciones),
  ]);

  const stats = [
    { label: 'Campañas Registradas', value: totalCampanas[0].count },
    { label: 'Convocatorias Activas', value: totalConvocatorias[0].count },
    { label: 'Total Inscripciones', value: totalInscripciones[0].count },
  ];

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-neutral-50 mb-8">Resumen General</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 shadow-xl">
            <h3 className="text-neutral-400 font-medium">{stat.label}</h3>
            <p className="text-4xl font-black text-[#E6D444] mt-2">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 bg-neutral-900 border border-neutral-800 rounded-xl p-6 shadow-xl">
        <h2 className="text-xl font-bold text-neutral-50 mb-4">Bienvenido al Panel VIP</h2>
        <p className="text-neutral-400">
          Usa la barra lateral para administrar las Campañas (temporadas), el Catálogo (profesores y talleres) y las Convocatorias (eventos disponibles para inscripción).
        </p>
      </div>
    </div>
  );
}
