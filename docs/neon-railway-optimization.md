# Arquitectura Optimizada: Next.js + Railway + Neon (Free Tiers)

Este documento sirve como plano (*blueprint*) para la construcción de CMS y aplicaciones web de bajos recursos. Su objetivo es garantizar un consumo ultra-eficiente que mantenga los proyectos dentro de las cuotas gratuitas de Railway (Memoria/CPU) y Neon (Horas de Computación).

## 1. El Problema de los Recursos Escasos
Al utilizar tiers gratuitos, los límites principales son:
- **Railway:** Limite de 500MB de RAM. Un Next.js por defecto puede consumir ~400MB, provocando reinicios si se usan múltiples apps.
- **Neon DB:** Límite de horas de cómputo activo (Compute Time). Si la base de datos no entra en modo "Idle" (Sleep) y se queda permanentemente encendida, consume rápidamente la cuota mensual.

## 2. Solución a Nivel Memoria (Railway)
Para reducir la memoria de ~450MB a ~100MB, Next.js debe configurarse en modo **Standalone**:

1. En `next.config.ts`, habilitar el modo standalone y deshabilitar caché de memoria (que infla la RAM):
   ```typescript
   export default {
     output: "standalone",
     cacheMaxMemorySize: 0,
   };
   ```

2. Usar un **Dockerfile** para el despliegue en lugar del Buildpack nativo. El Dockerfile debe copiar la carpeta `.next/standalone` y ejecutar `server.js` con Node.js puro, lo cual es mucho más ligero que `npm run start`.

## 3. Solución a Nivel Base de Datos (Neon)
El modo Standalone de Node.js se ejecuta 24/7 y la función nativa `fetch` mantiene *HTTP Keep-Alive* activado por defecto. Esto causa que Neon perciba una conexión TCP activa permanentemente y **nunca** se suspenda.

Para solucionarlo, se debe deshabilitar el caché de conexiones explícitamente en el driver:

```typescript
// lib/db/index.ts
import { neon, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

// CRÍTICO: Deshabilita el caché de conexiones para evitar el Keep-Alive infinito
// Permite que Neon vea 0 conexiones activas y se suspenda tras 5-10 minutos de inactividad.
neonConfig.fetchConnectionCache = false;

export function createDb() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL missing');
  
  const sql = neon(databaseUrl);
  return drizzle(sql, { schema });
}
```

## 4. Evitar Dependencias en Tiempo de Compilación (Build Time)
Dado que Railway construye las imágenes de Docker en un entorno aislado sin acceso a la base de datos (a menos que se pase explícitamente la variable de entorno al *builder*):

- **NUNCA** usar consultas a la base de datos dentro de `generateStaticParams` a menos que estés dispuesto a proveer `DATABASE_URL` durante el build.
- Si se necesita pre-renderizar, se deben manejar fallos graciosamente o depender de `dynamicParams = true` y renderizado bajo demanda (ISR/SSR).

## 5. Estrategia de Caché
- Usar agresivamente la directiva `revalidate` en `fetch` y `unstable_cache` para peticiones de bases de datos. 
- Evitar que los monitores de salud (Health Checks) de Railway despierten la base de datos. El endpoint `/api/health` debe ser 100% estático y no hacer queries SQL.

---
*Documento generado a partir de la exitosa depuración y optimización de colegio-acropolis.*
