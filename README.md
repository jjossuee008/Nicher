# Niher

# Prisma
## Sintaxis básica de Prisma

### Tipos de datos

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

### Modificadores del tipo

| Sintaxis | Significado |
|---|---|
| `nombre String` | Obligatorio (NOT NULL), que es el comportamiento por defecto |
| `nombre String?` | Opcional, admite NULL |
| `fotos Foto[]` | Lista de registros de otra tabla (relación "uno a muchos") |

### Atributos de campo (`@`)

| Sintaxis | Significado | En SQL |
|---|---|---|
| `@id` | Clave primaria | `PRIMARY KEY` |
| `@default(autoincrement())` | Número que sube solo: 1, 2, 3… | `SERIAL` |
| `@default(uuid())` | Genera un identificador aleatorio | `DEFAULT uuid` |
| `@default(now())` | Fecha y hora del momento de creación | `DEFAULT now()` |
| `@default(valor)` | Valor por defecto, como `false` o `0` | `DEFAULT valor` |
| `@unique` | No se puede repetir | `UNIQUE` |
| `@updatedAt` | Se actualiza solo al editar el registro | — |
| `@db.VarChar(n)` | Tipo concreto en la base de datos | `VARCHAR(n)` |
| `@map("nombre_bd")` | Nombre real de la columna en la BD | Nombre de columna |
| `@relation(fields: [x], references: [id])` | Clave foránea | `FOREIGN KEY` |

### Atributos de modelo (`@@`)

| Sintaxis | Significado | En SQL |
|---|---|---|
| `@@id([a, b])` | Clave primaria formada por dos columnas | `PRIMARY KEY(a, b)` |
| `@@unique([a, b])` | La combinación de a y b no se puede repetir | `UNIQUE(a, b)` |
| `@@index([a])` | Índice para acelerar las búsquedas | `CREATE INDEX` |
| `@@map("nombre_tabla")` | Nombre real de la tabla en la BD | Nombre de tabla |

### Opciones al borrar (dentro de `@relation`)

| Sintaxis | Qué pasa al borrar el registro "padre" |
|---|---|
| `onDelete: Cascade` | Se borran también los registros hijos |
| `onDelete: SetNull` | El campo del hijo queda en NULL (debe ser opcional, con `?`) |
| `onDelete: Restrict` | No permite borrar el padre mientras tenga hijos |

### Ejemplo

```prisma
model Usuario {
  id        Int      @id @default(autoincrement())
  username  String   @unique @db.VarChar(30)
  email     String   @unique @db.VarChar(100)
  bio       String?  @db.VarChar(160)
  creadoEn  DateTime @default(now())

  publicaciones Publicacion[]

  @@map("usuarios")
}

model Publicacion {
  id        Int      @id @default(autoincrement())
  texto     String
  usuarioId Int
  usuario   Usuario  @relation(fields: [usuarioId], references: [id], onDelete: Cascade)

  @@map("publicaciones")
}
```