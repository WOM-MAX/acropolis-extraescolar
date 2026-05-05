"use client"

import { useState } from "react"
import { cambiarEstadoInscripcion } from "@/app/actions/nominas"
import toast from "react-hot-toast"
import { Printer } from "lucide-react"

interface Alumno {
  id: string
  alumnoNombre: string
  alumnoRut: string
  apoderadoNombre: string
  apoderadoEmail: string
  estado: string
  fecha: string
}

interface NominaTableClientProps {
  convocatoriaId: number
  alumnos: Alumno[]
  tallerNombre: string
  profesorNombre: string
}

export function NominaTableClient({ convocatoriaId, alumnos, tallerNombre, profesorNombre }: NominaTableClientProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleEstadoChange = async (id: string, nuevoEstado: string) => {
    setLoadingId(id)
    const res = await cambiarEstadoInscripcion(id, nuevoEstado, convocatoriaId)
    if (res.success) {
      toast.success("Estado actualizado correctamente")
    } else {
      toast.error(res.error || "Error al actualizar")
    }
    setLoadingId(null)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white print:text-black">Lista de Alumnos</h2>
          <p className="text-neutral-400 print:text-neutral-700">Total inscritos: {alumnos.length}</p>
        </div>
        <button
          onClick={handlePrint}
          className="print:hidden inline-flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg font-medium transition-colors border border-neutral-700"
        >
          <Printer className="w-5 h-5" />
          Imprimir Nómina
        </button>
      </div>

      <div className="bg-neutral-900 print:bg-white border border-neutral-800 print:border-neutral-300 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left print:text-black">
            <thead className="bg-neutral-800/50 print:bg-neutral-100 text-neutral-400 print:text-black border-b border-neutral-800 print:border-neutral-300">
              <tr>
                <th className="px-6 py-4 font-medium">N°</th>
                <th className="px-6 py-4 font-medium">Nombre Alumno</th>
                <th className="px-6 py-4 font-medium">RUT</th>
                <th className="px-6 py-4 font-medium">Apoderado</th>
                <th className="px-6 py-4 font-medium print:hidden">Contacto</th>
                <th className="px-6 py-4 font-medium">Estado</th>
                <th className="px-6 py-4 font-medium text-right print:hidden">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/50 print:divide-neutral-300">
              {alumnos.map((alumno, index) => (
                <tr key={alumno.id} className="hover:bg-neutral-800/30 print:hover:bg-transparent transition-colors">
                  <td className="px-6 py-4 text-neutral-500 print:text-black">{index + 1}</td>
                  <td className="px-6 py-4 font-medium text-neutral-200 print:text-black">
                    {alumno.alumnoNombre}
                  </td>
                  <td className="px-6 py-4 text-neutral-400 print:text-black">{alumno.alumnoRut}</td>
                  <td className="px-6 py-4 text-neutral-300 print:text-black">{alumno.apoderadoNombre}</td>
                  <td className="px-6 py-4 text-neutral-400 print:hidden">{alumno.apoderadoEmail}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                      alumno.estado === 'CONFIRMADA' 
                        ? 'bg-green-500/10 text-green-400 border-green-500/20 print:border-none print:text-black print:p-0'
                        : alumno.estado === 'CANCELADA'
                        ? 'bg-red-500/10 text-red-400 border-red-500/20 print:border-none print:text-black print:p-0'
                        : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20 print:border-none print:text-black print:p-0'
                    }`}>
                      {alumno.estado}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right print:hidden">
                    <select
                      disabled={loadingId === alumno.id}
                      value={alumno.estado}
                      onChange={(e) => handleEstadoChange(alumno.id, e.target.value)}
                      className="bg-neutral-950 border border-neutral-700 text-neutral-300 text-sm rounded-lg focus:ring-[#E6D444] focus:border-[#E6D444] block p-2 w-full max-w-[140px] ml-auto disabled:opacity-50"
                    >
                      <option value="CONFIRMADA">CONFIRMADA</option>
                      <option value="CANCELADA">CANCELADA</option>
                    </select>
                  </td>
                </tr>
              ))}
              {alumnos.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-neutral-500 print:text-black">
                    Aún no hay alumnos inscritos en este taller.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Print Footer */}
      <div className="hidden print:block mt-12 pt-8 border-t border-neutral-300">
        <div className="flex justify-between">
          <div className="text-center w-64">
            <div className="border-b border-black mb-2 h-16"></div>
            <p className="font-bold">Firma Profesor(a)</p>
            <p>{profesorNombre}</p>
          </div>
          <div className="text-center w-64">
            <div className="border-b border-black mb-2 h-16"></div>
            <p className="font-bold">Firma Coordinador(a)</p>
          </div>
        </div>
      </div>
      
      {/* Print styles */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden;
          }
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          @page {
            margin: 2cm;
            size: portrait;
          }
        }
      `}} />
    </div>
  )
}
