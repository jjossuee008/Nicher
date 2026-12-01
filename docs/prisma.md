# Prisma: guía para Nicher

Resumen de todo lo necesario para trabajar con Prisma 7 en Nicher: cómo se escribe el esquema, cómo se relacionan las tablas, qué comandos se usan y cómo se consultan los datos desde Next.js.

## Índice

1. [Tipos de datos](#1-tipos-de-datos)
2. [Modificadores del tipo](#2-modificadores-del-tipo)
3. [Atributos de campo (`@`)](#3-atributos-de-campo-)
4. [Atributos de modelo (`@@`)](#4-atributos-de-modelo-)
5. [Enums](#5-enums)
6. [Relaciones](#6-relaciones)
7. [Opciones al borrar](#7-opciones-al-borrar-dentro-de-relation)
8. [Configuración en Prisma 7](#8-configuración-en-prisma-7)
9. [Comandos](#9-comandos)
10. [Flujo de trabajo al cambiar el esquema](#10-flujo-de-trabajo-al-cambiar-el-esquema)
11. [Usar Prisma en Next.js](#11-usar-prisma-en-nextjs)
12. [Consultas (CRUD)](#12-consultas-crud)
13. [Consultas de Nicher](#13-consultas-de-nicher)
14. [Errores frecuentes](#14-errores-frecuentes)
15. [Buenas prácticas](#15-buenas-prácticas)

---

## 1. Tipos de datos

| Prisma | En PostgreSQL | Para qué sirve |
|---|---|---|
| `String` | `TEXT` | Texto sin límite |
| `String @db.VarChar(n)` | `VARCHAR(n)` | Texto con un máximo de n caracteres |
| `Int` | `INTEGER` | Números enteros |
| `Float` | `DOUBLE PRECISION` | Números con decimales |
| `Decimal` | `DECIMAL` | Decimales exactos, como precios |
| `Boolean` | `BOOLEAN` | Verdadero o falso |
| `DateTime` | `TIMESTAMP` | Fecha y hora |
| `Json` | `JSONB` | Datos en formato JSON |

> En PostgreSQL, `VARCHAR(n)` no ocupa menos espacio que `TEXT`: el número es una **regla de validación** (la base de datos rechaza textos más largos).

## 2. Modificadores del tipo

| Sintaxis | Significado |
|---|---|
| `nombre String` | Obligatorio (NOT NULL), que es el comportamiento por defecto |
| `nombre String?` | Opcional, admite NULL |
| `fotos Foto[]` | Lista de registros de otra tabla (el lado "muchos" de una relación). No crea columna |

## 3. Atributos de campo (`@`)

| Sintaxis | Significado | En SQL |
|---|---|---|
| `@id` | Clave primaria | `PRIMARY KEY` |
| `@default(autoincrement())` | Número que sube solo: 1, 2, 3… | `SERIAL` |
| `@default(uuid())` | Genera un identificador aleatorio | — (lo genera Prisma) |
| `@default(now())` | Fecha y hora del momento de creación | `DEFAULT now()` |
| `@default(valor)` | Valor por defecto, como `false` o `0` | `DEFAULT valor` |
| `@unique` | No se puede repetir | `UNIQUE` |
| `@updatedAt` | Se actualiza solo al editar el registro | — |
| `@db.VarChar(n)` | Tipo concreto en la base de datos | `VARCHAR(n)` |
| `@map("nombre_bd")` | Nombre real de la columna en la BD | Nombre de columna |
| `@relation(fields: [x], references: [id])` | Clave foránea | `FOREIGN KEY` |

## 4. Atributos de modelo (`@@`)

| Sintaxis | Significado | En SQL |
|---|---|---|
| `@@id([a, b])` | Clave primaria formada por dos columnas | `PRIMARY KEY(a, b)` |
| `@@unique([a, b])` | La combinación de a y b no se puede repetir | `UNIQUE(a, b)` |
| `@@index([a])` | Índice para acelerar las búsquedas | `CREATE INDEX` |
| `@@map("nombre_tabla")` | Nombre real de la tabla en la BD | Nombre de tabla |

> PostgreSQL **no crea índices automáticamente en las claves foráneas**. Conviene añadir `@@index` en los campos por los que se busca a menudo (por ejemplo, `songId` en `Comment`).

## 5. Enums

Un enum es una **lista cerrada de valores**. La base de datos rechaza cualquier valor que no esté en la lista.

```prisma
enum Role {
  Artista
  Oyente
}

model User {
  id          Int  @id @default(autoincrement())
  accountType Role
}
```

En el código se usa como texto (`"Artista"`) o importando el enum generado:

```ts
import { Role } from "@/generated/prisma/client";

if (user.accountType === Role.Artista) { /* ... */ }
```

---

## 6. Relaciones

### Regla de oro: una relación se declara en los dos modelos

| Lado | Qué lleva | Ejemplo |
|---|---|---|
| El que tiene la clave foránea | El campo del id **y** el campo con `@relation(...)` | `userId Int` + `user User @relation(fields: [userId], references: [id])` |
| El otro lado | Solo un campo de lista (o uno opcional en 1 a 1), **sin** `@relation` | `comments Comment[]` |

Si falta uno de los dos lados, Prisma da el error *"missing an opposite relation field"*. `pnpm prisma format` lo completa automáticamente.

### Uno a muchos (1:N)

Un usuario escribe muchos comentarios; cada comentario es de un usuario.

```prisma
model User {
  id       Int       @id @default(autoincrement())
  comments Comment[]
}

model Comment {
  id     Int  @id @default(autoincrement())
  userId Int
  user   User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

### Uno a uno (1:1)

Igual que 1:N, pero la clave foránea lleva `@unique` y el otro lado es opcional (`?`) en vez de lista.

```prisma
model User {
  id      Int      @id @default(autoincrement())
  profile Profile?
}

model Profile {
  id     Int  @id @default(autoincrement())
  userId Int  @unique
  user   User @relation(fields: [userId], references: [id])
}
```

### Muchos a muchos (N:M) con tabla intermedia explícita

Es la forma que usa Nicher (`SavedSong`, `SongArtist`, `Follow`): se crea una tabla intermedia con una clave primaria compuesta. Tiene la ventaja de que se pueden añadir campos propios, como `createdAt`.

```prisma
model SavedSong {
  userId    Int
  songId    Int
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  song Song @relation(fields: [songId], references: [id], onDelete: Cascade)

  @@id([userId, songId])
}
```

> Existe también la N:M **implícita** (`songs Song[]` en un lado y `users User[]` en el otro, sin tabla intermedia escrita), pero no admite campos extra. En Nicher se usa la explícita.

### Relación de un modelo consigo mismo (con nombre)

Cuando dos relaciones unen los **mismos dos modelos**, cada una necesita un nombre para que Prisma sepa emparejar sus lados. Es el caso de `Follow`, que une `User` con `User` dos veces.

```prisma
model User {
  id        Int      @id @default(autoincrement())
  following Follow[] @relation("Seguidor") // a quién sigue
  followers Follow[] @relation("Seguido")  // quién le sigue
}

model Follow {
  followerId Int
  followedId Int

  follower User @relation("Seguidor", fields: [followerId], references: [id], onDelete: Cascade)
  followed User @relation("Seguido", fields: [followedId], references: [id], onDelete: Cascade)

  @@id([followerId, followedId])
}
```

### Relaciones de Nicher

```mermaid
erDiagram
    User ||--o{ Comment : escribe
    Song ||--o{ Comment : recibe
    User ||--o{ SavedSong : guarda
    Song ||--o{ SavedSong : "es guardada"
    User ||--o{ SongArtist : participa
    Song ||--o{ SongArtist : "tiene artistas"
    User ||--o{ Follow : "sigue (follower)"
    User ||--o{ Follow : "es seguido (followed)"
```

| Relación | Tipo | Cómo se resuelve |
|---|---|---|
| User – Comment | 1:N | `Comment.userId` |
| Song – Comment | 1:N | `Comment.songId` |
| User – Song (guardar) | N:M | Tabla `SavedSong` |
| User – Song (artistas) | N:M | Tabla `SongArtist` |
| User – User (seguir) | N:M | Tabla `Follow` con relaciones con nombre |

## 7. Opciones al borrar (dentro de `@relation`)

| Sintaxis | Qué pasa al borrar el registro "padre" |
|---|---|
| `onDelete: Cascade` | Se borran también los registros hijos |
| `onDelete: SetNull` | El campo del hijo queda en NULL (debe ser opcional, con `?`) |
| `onDelete: Restrict` | No permite borrar el padre mientras tenga hijos |

En Nicher se usa `Cascade` en todas las relaciones: si se borra un usuario o una canción, desaparecen sus comentarios, guardados y seguimientos, y no quedan registros "huérfanos".

---

## 8. Configuración en Prisma 7

### Archivos

| Archivo | Para qué sirve |
|---|---|
| `prisma/schema.prisma` | Modelos, campos y relaciones |
| `prisma.config.ts` | Configuración de Prisma: dónde está el esquema, las migraciones y la dirección de la BD. **Debe llamarse exactamente así** y estar en la raíz del proyecto |
| `.env` | Datos secretos, como `DATABASE_URL`. **No se sube a GitHub** |
| `prisma/migrations/` | Historial de cambios de la base de datos. **Sí se sube a GitHub** |
| `src/generated/prisma/` | Cliente generado por Prisma. Se puede regenerar, así que se suele excluir de GitHub |

### Novedades de Prisma 7 respecto a versiones anteriores

- El `url` **ya no va en `schema.prisma`**, sino en `prisma.config.ts`.
- El `.env` **no se carga solo**: se carga con `import "dotenv/config"` al principio de `prisma.config.ts`.
- El generador es `prisma-client` y requiere indicar `output`.
- Para conectarse desde el código hace falta un **adaptador** (`@prisma/adapter-pg` para PostgreSQL). Ver [apartado 11](#11-usar-prisma-en-nextjs).

### `schema.prisma` (cabecera)

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}
```

### `prisma.config.ts`

```ts
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
```

### `.env`

```env
DATABASE_URL="postgresql://usuario:contraseña@servidor.neon.tech/neondb?sslmode=require"
```

### `.gitignore` (líneas a comprobar)

```gitignore
.env
/src/generated/prisma
```

---

## 9. Comandos

Con pnpm se escriben como `pnpm prisma <comando>`.

| Comando | Qué hace | Cuándo usarlo |
|---|---|---|
| `pnpm prisma validate` | Comprueba que el esquema no tiene errores | Después de editar `schema.prisma` |
| `pnpm prisma format` | Ordena el esquema y añade los lados de relación que falten | Para dejarlo limpio |
| `pnpm prisma migrate dev --name nombre` | Crea una migración con los cambios y la aplica en la BD | Cada vez que cambia el esquema (en desarrollo) |
| `pnpm prisma generate` | Genera el cliente para usarlo desde el código | Después de cada migración o cambio del esquema |
| `pnpm prisma studio` | Abre una web para ver y editar los datos | Para comprobar qué hay en la BD |
| `pnpm prisma migrate status` | Muestra qué migraciones están aplicadas | Si hay dudas sobre el estado de la BD |
| `pnpm prisma migrate reset` | **Borra todos los datos**, vuelve a aplicar todas las migraciones | Solo en desarrollo, para empezar de cero |
| `pnpm prisma db push` | Aplica el esquema sin crear migración | Pruebas rápidas; en Nicher se usa `migrate dev` |
| `pnpm prisma db pull` | Lee una BD existente y escribe el esquema a partir de ella | Si la BD se creó antes que el esquema |

> **Neon y migraciones:** si `migrate dev` falla con la cadena de conexión que lleva `-pooler` en el servidor, se usa la cadena **sin** `-pooler` (conexión directa), que es la que Neon recomienda para migraciones.
>
> **Red de clase:** el puerto 5432 está bloqueado, así que los comandos que se conectan a la BD (`migrate`, `studio`, `db push`) se ejecutan desde otra red.

## 10. Flujo de trabajo al cambiar el esquema

1. Editar `prisma/schema.prisma`.
2. `pnpm prisma validate` → corregir errores si los hay.
3. `pnpm prisma migrate dev --name descripcion_del_cambio` (por ejemplo `init`, `add_cover_url`).
4. `pnpm prisma generate` para actualizar el cliente.
5. Comprobar los datos con `pnpm prisma studio`.
6. Subir a GitHub el esquema **y** la carpeta `prisma/migrations`.

> Las migraciones son como "commits" de la base de datos: cada una guarda el SQL de un cambio. Por eso no se editan a mano una vez aplicadas.

---

## 11. Usar Prisma en Next.js

### Paquetes necesarios

```bash
pnpm add @prisma/client @prisma/adapter-pg pg
pnpm add -D prisma dotenv @types/pg
```

### Archivo `src/lib/prisma.ts`

Se crea **una única instancia** del cliente para toda la web. En desarrollo, Next.js recarga el código a cada cambio; sin este truco se abriría una conexión nueva cada vez y se agotarían las conexiones de Neon.

```ts
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

Uso desde cualquier archivo del servidor:

```ts
import { prisma } from "@/lib/prisma";
```

### Dónde se puede usar Prisma

| Sí (servidor) | No (navegador) |
|---|---|
| Server Components (por defecto en `app/`) | Componentes con `"use client"` |
| Server Actions (`"use server"`) | Código que se ejecuta en el navegador |
| Route Handlers (`app/api/.../route.ts`) | |

> Prisma usa la contraseña de la BD, así que **solo puede ejecutarse en el servidor**. Si un componente de cliente necesita datos, los pide a una Server Action o a un Route Handler.

---

## 12. Consultas (CRUD)

Todas las consultas son asíncronas: se usan con `await`. El nombre del modelo va en minúscula: `prisma.user`, `prisma.song`, `prisma.savedSong`…

### Crear

```ts
const cancion = await prisma.song.create({
  data: { title: "Barrio", audioUrl: "https://...", genre: "Rap" },
});
```

### Leer

| Método | Devuelve |
|---|---|
| `findUnique({ where })` | Un registro buscado por `@id` o `@unique`, o `null` |
| `findFirst({ where })` | El primer registro que cumple la condición, o `null` |
| `findMany({ where })` | Una lista (vacía si no hay resultados) |
| `count({ where })` | Un número |

```ts
const user = await prisma.user.findUnique({ where: { email: "ana@mail.com" } });
const canciones = await prisma.song.findMany({ where: { genre: "Rap" } });
```

### Actualizar

```ts
await prisma.user.update({
  where: { id: 1 },
  data: { bannerUrl: "https://..." },
});
```

### Borrar

```ts
await prisma.comment.delete({ where: { id: 5 } });
```

### Opciones de las consultas

| Opción | Para qué sirve | Ejemplo |
|---|---|---|
| `where` | Filtrar | `where: { genre: "Rap" }` |
| `select` | Elegir qué campos devolver | `select: { id: true, username: true }` |
| `include` | Traer también los datos relacionados | `include: { comments: true }` |
| `orderBy` | Ordenar | `orderBy: { createdAt: "desc" }` |
| `take` | Limitar el número de resultados | `take: 20` |
| `skip` | Saltar resultados (paginación) | `skip: 20` |
| `_count` | Contar registros relacionados | `_count: { select: { followers: true } }` |

> `select` e `include` no se pueden usar a la vez en el mismo nivel.

### Filtros de `where`

| Filtro | Significado | Ejemplo |
|---|---|---|
| `equals` / valor directo | Igual a | `{ genre: "Rap" }` |
| `not` | Distinto de | `{ genre: { not: "Trap" } }` |
| `contains` | Contiene el texto | `{ title: { contains: "noche", mode: "insensitive" } }` |
| `startsWith` | Empieza por | `{ username: { startsWith: "mc" } }` |
| `in` | Está en la lista | `{ id: { in: [1, 2, 3] } }` |
| `gt`, `gte`, `lt`, `lte` | Mayor, mayor o igual, menor, menor o igual | `{ createdAt: { gte: fecha } }` |
| `OR`, `AND`, `NOT` | Combinar condiciones | `{ OR: [{ title: ... }, { genre: ... }] }` |
| `some`, `none`, `every` | Condición sobre una lista relacionada | `{ artists: { some: { artistId: 3 } } }` |

> `mode: "insensitive"` hace que la búsqueda no distinga mayúsculas de minúsculas.

### Claves compuestas

En las tablas con `@@id([a, b])`, Prisma crea un nombre especial `a_b` para buscar por las dos columnas a la vez:

```ts
await prisma.savedSong.findUnique({
  where: { userId_songId: { userId: 1, songId: 10 } },
});
```

### Varias operaciones a la vez (transacción)

Si una falla, no se aplica ninguna:

```ts
await prisma.$transaction([
  prisma.comment.deleteMany({ where: { userId: 1 } }),
  prisma.user.delete({ where: { id: 1 } }),
]);
```

---

## 13. Consultas de Nicher

### Registro de usuario

```ts
import bcrypt from "bcryptjs";

const passwordHash = await bcrypt.hash(password, 10);

const user = await prisma.user.create({
  data: { email, username, passwordHash, accountType: "Artista" },
});
```

> Nunca se guarda la contraseña tal cual: se guarda su **hash**. Para iniciar sesión se compara con `bcrypt.compare(password, user.passwordHash)`.

### Subir una canción (con uno o varios artistas)

```ts
const cancion = await prisma.song.create({
  data: {
    title,
    audioUrl,
    genre: "Rap",
    artists: {
      create: [{ artistId: artistaId }, { artistId: colaboradorId }],
    },
  },
});
```

### Feed: últimas canciones con sus artistas y contadores

```ts
const feed = await prisma.song.findMany({
  orderBy: { createdAt: "desc" },
  take: 20,
  include: {
    artists: {
      include: { artist: { select: { id: true, username: true } } },
    },
    _count: { select: { comments: true, savedBy: true } },
  },
});
```

### Artistas emergentes (los que tienen menos seguidores)

```ts
const emergentes = await prisma.user.findMany({
  where: { accountType: "Artista" },
  orderBy: { followers: { _count: "asc" } },
  take: 10,
  select: { id: true, username: true, bannerUrl: true },
});
```

### Perfil de artista

```ts
const perfil = await prisma.user.findUnique({
  where: { username },
  select: {
    id: true,
    username: true,
    accountType: true,
    bannerUrl: true,
    _count: { select: { followers: true, following: true } },
    songs: { include: { song: true } },
  },
});
```

> Se usa `select` para **no enviar nunca `passwordHash`** fuera del servidor.

### Seguir y dejar de seguir

```ts
// Seguir
await prisma.follow.create({
  data: { followerId: miId, followedId: artistaId },
});

// Dejar de seguir
await prisma.follow.delete({
  where: { followerId_followedId: { followerId: miId, followedId: artistaId } },
});

// ¿Ya le sigo?
const loSigo = await prisma.follow.findUnique({
  where: { followerId_followedId: { followerId: miId, followedId: artistaId } },
});
```

### Guardar y quitar de guardados

```ts
await prisma.savedSong.create({ data: { userId: miId, songId } });

await prisma.savedSong.delete({
  where: { userId_songId: { userId: miId, songId } },
});

// Mis canciones guardadas
const guardadas = await prisma.savedSong.findMany({
  where: { userId: miId },
  orderBy: { createdAt: "desc" },
  include: { song: true },
});
```

### Comentarios de una canción

```ts
await prisma.comment.create({
  data: { text, userId: miId, songId },
});

const comentarios = await prisma.comment.findMany({
  where: { songId },
  orderBy: { createdAt: "asc" },
  include: { user: { select: { username: true } } },
});
```

### Buscador

```ts
const resultados = await prisma.user.findMany({
  where: {
    accountType: "Artista",
    username: { contains: texto, mode: "insensitive" },
  },
  take: 10,
  select: { id: true, username: true },
});
```

---

## 14. Errores frecuentes

| Error | Causa | Solución |
|---|---|---|
| `Argument "url" is missing in data source block "db"` | Prisma no encuentra `prisma.config.ts` (nombre distinto o en otra carpeta) | Llamarlo exactamente `prisma.config.ts` y ponerlo en la raíz |
| `missing an opposite relation field` | Falta un lado de la relación | Añadir el campo de lista en el otro modelo o usar `prisma format` |
| `Ambiguous relation detected` | Dos relaciones entre los mismos modelos sin nombre | Darles un nombre con `@relation("Nombre", ...)` |
| `P1001: Can't reach database server` | No hay conexión con la BD (red de clase, Neon suspendido, URL mal escrita) | Probar desde otra red y revisar `DATABASE_URL` |
| `P2002: Unique constraint failed` | Se intenta repetir un valor `@unique` o una clave compuesta (email repetido, seguir dos veces) | Comprobar antes o capturar el error y avisar al usuario |
| `P2025: Record not found` | `update` o `delete` de algo que no existe | Comprobar que el registro existe |
| `P2003: Foreign key constraint failed` | Se usa un id que no existe en la otra tabla | Comprobar que el usuario o la canción existen |
| `Cannot find module '@/generated/prisma/client'` | Falta generar el cliente | `pnpm prisma generate` |
| VS Code marca errores que la terminal no da | El editor no se ha actualizado | `Ctrl + Shift + P` → *TypeScript: Restart TS Server* o *Reload Window*; actualizar la extensión de Prisma |

Capturar un error de Prisma por su código:

```ts
import { Prisma } from "@/generated/prisma/client";

try {
  await prisma.user.create({ data });
} catch (e) {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
    // El email o el username ya existen
  }
}
```

## 15. Buenas prácticas

- **La terminal manda:** si `prisma validate` dice que el esquema es válido, lo es, aunque el editor marque algo.
- **No subir nunca el `.env`** a GitHub: contiene la contraseña de la base de datos.
- **Sí subir `prisma/migrations`**: es el historial de la base de datos.
- **No devolver nunca `passwordHash`**: usar `select` para elegir los campos que salen del servidor.
- **Validar en el servidor** lo que la base de datos no puede comprobar: que solo se siga a artistas, que solo un artista suba canciones, la longitud de los comentarios…
- **Una sola instancia de `PrismaClient`** (archivo `src/lib/prisma.ts`).
- **Nombres en inglés y en camelCase** en el esquema (`createdAt`, `audioUrl`), igual que en el diagrama y en la memoria.
