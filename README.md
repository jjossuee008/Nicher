# Nicher
## 1.1 Presentación

Nicher es una red social para cantantes poco conocidos y para oyentes que quieren descubrir música nueva. En su primera versión se centra en el **rap español underground** y, a largo plazo, aspira a ampliarse a otros géneros.

## 1.2 El problema

Las plataformas de música más usadas, como Spotify, dan visibilidad sobre todo a artistas ya consolidados. Un cantante emergente tiene muy difícil que alguien lo escuche, y un oyente curioso tiene pocos lugares donde descubrir sonidos nuevos más allá de lo que le recomienda el algoritmo.

## 1.3 La propuesta

Nicher no es solo un lugar donde escuchar música, sino una comunidad donde los artistas emergentes comparten su trabajo y se dan a conocer, y donde los oyentes descubren talento nuevo y conectan con gente de gustos parecidos. Su enfoque es el contrario al de las grandes plataformas: dar prioridad al talento emergente por encima de los éxitos masivos.

## 1.4 Motivación

El proyecto nace de la percepción de que gran parte del rap actual ha perdido diversidad y espíritu de movimiento, y de las ganas de darle un espacio a quienes quieren aportar sonidos nuevos.

## 1.5 Continuidad

Nicher no se plantea solo como un trabajo de fin de grado, sino como un proyecto con vocación de continuar. Las líneas de ampliación descritas en el apartado 3.4 marcan la hoja de ruta para su desarrollo posterior.

# 2. Objetivos

## 2.1 Objetivo general

Diseñar y desarrollar una aplicación web que funcione como red social para artistas emergentes de rap español y para oyentes interesados en descubrir música nueva, dando prioridad al talento poco conocido frente a los éxitos masivos.

## 2.2 Objetivos específicos

- Permitir el registro y el inicio de sesión de dos tipos de usuario: oyentes y artistas.

- Permitir a los artistas subir canciones y a los usuarios reproducirlas.
- Ofrecer un feed de descubrimiento centrado en artistas emergentes.
- Permitir seguir artistas, guardar canciones y comentarlas.
- Diseñar una interfaz coherente y accesible, con contrastes de color que cumplan las pautas WCAG.
- Desarrollar el proyecto con herramientas gratuitas y de uso extendido.
- Dejar una base preparada para incorporar las ampliaciones futuras sin rehacer lo existente.

# 3. Análisis

## 3.1 Público objetivo

Nicher se dirige a dos perfiles que se necesitan entre sí:

- **Artistas emergentes de rap español** que quieren dar a conocer su música a personas que buscan talento nuevo.
- **Oyentes** con ganas de descubrir sonidos distintos y de conectar con gente de gustos parecidos.

## 3.2 Competencia y diferenciación

Las plataformas generalistas, como Spotify, concentran su visibilidad en artistas consolidados. Las plataformas abiertas a artistas independientes, como SoundCloud o Bandcamp, permiten publicar música, pero no se centran en un género ni en un público concreto. Nicher se diferencia por su **enfoque exclusivo en el rap español underground** y por **dar prioridad al talento emergente** en lugar de a los éxitos masivos.

## 3.3 Funcionalidades de la versión 1.0

- Perfiles de artista y de oyente.
- Subida y reproducción de canciones.
- Feed de descubrimiento de artistas emergentes.
- Seguir artistas, guardar y comentar canciones.

## 3.4 Líneas de ampliación futuras

- Filtros del feed por ubicación (local, nacional, mundial).
- Mensajes entre usuarios con gustos parecidos.
- Planificación de conciertos en grupo.
- Buscador de conciertos de los artistas favoritos.

## 3.5 Requisitos no funcionales

- **Accesibilidad:** contraste mínimo de 4,5:1 en el texto normal, según las pautas WCAG.
- **Coste:** uso de herramientas gratuitas.
- **Seguridad y privacidad:** gestión del registro y las sesiones con una herramienta de autenticación consolidada, y aceptación de los términos y de la política de privacidad al crear una cuenta.
- **Mantenibilidad:** control de versiones con Git para conservar el historial de cambios.

# 4. Herramientas utilizadas

## 4.1 Entorno de desarrollo

- **Node.js:** entorno que ejecuta JavaScript fuera del navegador. Sobre él funcionan las herramientas de JavaScript del proyecto, y permite escribir el código del servidor en el mismo lenguaje que el resto de la web.
- **pnpm:** gestor de paquetes que descarga e instala las librerías que necesita el proyecto. Se ha elegido frente a npm porque guarda las librerías una sola vez en el equipo y las comparte entre proyectos, lo que ahorra espacio y tiempo.
- **Git:** guarda el historial del proyecto para poder volver a versiones anteriores en caso de fallo, mejora o cambio, y deja constancia del progreso.
- **Neon:** servicio que ofrece una base de datos PostgreSQL alojada en la nube. Permite usar la misma base de datos desde distintos dispositivos sin depender de una instalación local (apartado 7.5).

## 4.2 Construcción de la web

- **Next.js:** framework principal. Un framework es un esqueleto ya montado que ahorra construirlo desde cero: ofrece la estructura de páginas, las rutas y la parte que se comunica con el servidor. Se ha elegido porque permite desarrollar el front y el back en un único proyecto.
- **Tailwind CSS:** da estilo a la web mediante clases cortas escritas directamente en el HTML. Permite definir la paleta de colores de Nicher una sola vez y reutilizarla por nombre en toda la web.
- **PostgreSQL:** base de datos donde se guardarán usuarios, canciones, comentarios y seguidores. Se ha elegido por ser gratuita y por adaptarse bien a datos muy relacionados entre sí. Se utiliza a través del servicio Neon.
- **Prisma:** define las tablas de la base de datos y permite consultar sus datos desde el código, sin escribir SQL a mano.
- **Better Auth** gestiona el registro y el inicio de sesión. La autenticación es una zona delicada de seguridad, y usar una herramienta consolidada reduce el riesgo de errores graves frente a una implementación propia.

## 4.3 Diseño y administración

- **Figma:** diseño de las pantallas antes de programarlas.
- **SQL Shell (psql) y consola web de Neon:** herramientas para conectarse a la base de datos, ejecutar consultas y comprobar su contenido. Se usan en lugar de pgAdmin 4, que daba problemas al abrirse (apartado 7.4).

## Documentación

- [Guía de Prisma](docs/prisma.md): esquema, relaciones, comandos y consultas.
- [Documentacion Nicher](docs/NICHER.docx): pasos realizados, decisiones tomadas y errores encontrados.