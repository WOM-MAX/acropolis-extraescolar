"use client"

import * as React from "react"
import { X, Loader2, CheckCircle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { registrarInscripcion } from "@/app/actions/inscripcion"
import { motion, AnimatePresence } from "framer-motion"

export interface ModalInscripcionProps {
  isOpen: boolean
  onClose: () => void
  convocatoriaId: string
  tituloEvento: string
}

export function ModalInscripcion({
  isOpen,
  onClose,
  convocatoriaId,
  tituloEvento,
}: ModalInscripcionProps) {
  const [isPending, setIsPending] = React.useState(false)
  const [result, setResult] = React.useState<{ success: boolean; message: string; estado?: string } | null>(null)

  // Prevenir scroll en el body cuando el modal está abierto
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
      // Reset state on close
      setTimeout(() => setResult(null), 300)
    }
    return () => {
      document.body.style.overflow = "unset"
    }
  }, [isOpen])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsPending(true)
    setResult(null)

    const formData = new FormData(e.currentTarget)
    // convocatoriaId needs to be added manually or via hidden input, we'll use hidden input in the form
    
    try {
      const response = await registrarInscripcion(formData)
      setResult(response)
    } catch (error) {
      setResult({ success: false, message: "Ocurrió un error inesperado. Intenta de nuevo." })
    } finally {
      setIsPending(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
            onClick={onClose}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg overflow-hidden rounded-xl bg-neutral-900 border border-neutral-800 shadow-2xl p-6 sm:p-8"
            >
              <button
                onClick={onClose}
                className="absolute right-4 top-4 rounded-md p-1 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100 transition-colors"
              >
                <X className="h-5 w-5" />
                <span className="sr-only">Cerrar</span>
              </button>

              <div className="mb-6">
                <h2 className="text-2xl font-bold text-neutral-50 mb-1">
                  Inscripción
                </h2>
                <p className="text-sm text-neutral-400">
                  Estás a punto de solicitar cupo para <strong className="text-[#E6D444]">{tituloEvento}</strong>.
                </p>
              </div>

              {result ? (
                <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
                  {result.success ? (
                    <CheckCircle className="h-16 w-16 text-[#E6D444]" />
                  ) : (
                    <AlertCircle className="h-16 w-16 text-red-500" />
                  )}
                  <div>
                    <h3 className="text-xl font-bold text-neutral-50 mb-2">
                      {result.success ? "¡Solicitud Recibida!" : "Error en la inscripción"}
                    </h3>
                    <p className="text-neutral-400">{result.message}</p>
                  </div>
                  <Button variant="outline" className="mt-4 w-full" onClick={onClose}>
                    Cerrar
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input type="hidden" name="convocatoriaId" value={convocatoriaId} />
                  
                  <div className="space-y-1">
                    <label htmlFor="alumnoNombre" className="text-sm font-medium text-neutral-200">
                      Nombre del Alumno/a
                    </label>
                    <Input id="alumnoNombre" name="alumnoNombre" required placeholder="Ej: Juan Pérez" />
                  </div>
                  
                  <div className="space-y-1">
                    <label htmlFor="alumnoRut" className="text-sm font-medium text-neutral-200">
                      RUT del Alumno/a
                    </label>
                    <Input id="alumnoRut" name="alumnoRut" required placeholder="Ej: 12.345.678-9" />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="apoderadoNombre" className="text-sm font-medium text-neutral-200">
                      Nombre del Apoderado/a
                    </label>
                    <Input id="apoderadoNombre" name="apoderadoNombre" required placeholder="Ej: María González" />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="apoderadoEmail" className="text-sm font-medium text-neutral-200">
                      Correo Institucional
                    </label>
                    <Input 
                      id="apoderadoEmail" 
                      name="apoderadoEmail" 
                      type="email" 
                      required 
                      placeholder="ejemplo@colegioacropolis.cl" 
                    />
                    <p className="text-xs text-neutral-500 mt-1">
                      Solo se admiten correos @colegioacropolis.cl
                    </p>
                  </div>

                  <div className="pt-4 flex justify-end gap-3">
                    <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
                      Cancelar
                    </Button>
                    <Button type="submit" variant="primary" disabled={isPending}>
                      {isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Procesando...
                        </>
                      ) : (
                        "Confirmar Inscripción"
                      )}
                    </Button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
