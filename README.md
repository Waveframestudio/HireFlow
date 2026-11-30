# 🚀 HireFlow — Sistema de Gestión de Selección y Talento (ATS)

<p align="center">
  <img src="public/screenshots/Screenshot_11.png" alt="HireFlow Banner" width="100%" style="border-radius: 14px; box-shadow: 0 10px 30px rgba(0,0,0,0.15);" />
</p>

<p align="center">
  <strong>Plataforma moderna, ágil y colaborativa de Recursos Humanos para centralizar el flujo de reclutamiento de punta a punta.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Supabase-Database_%26_Auth-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Licencia-MIT-EC623E?style=for-the-badge" alt="License MIT" />
</p>

---

## 📌 Descripción del Proyecto

> **HireFlow** es un sistema ATS moderno e intuitivo para equipos de Recursos Humanos y Reclutamiento. Optimiza la publicación de vacantes, el seguimiento de candidatos mediante pipeline visual, la coordinación y calificación de entrevistas, y la toma de decisiones con analíticas en tiempo real.

---

## ✨ Características Principales

- 📊 **Dashboard Ejecutivo & KPIs:** Métricas de postulaciones activas, vacantes abiertas, contrataciones recientes y tasa de conversión global.
- 💼 **Gestión Integral de Vacantes:** Creación, edición, filtros por departamento/modalidad (remoto, presencial, híbrido) y control del estado de publicación.
- 🎯 **Pipeline ATS Interactivo:** Tablero dinámico por etapas de selección (*Nuevo Postulante*, *Screening*, *Entrevista Técnica*, *Oferta*, *Contratado*, *Descartado*).
- 👥 **Base Centralizada de Candidatos:** Búsqueda rápida, filtros avanzados, visualización de perfiles y visor de CVs compatible con PDF.
- 📅 **Coordinación de Entrevistas y Citaciones:** Agendamiento inteligente con selección de fecha/hora, enlaces de Google Meet y calificación por estrellas con feedback detallado.
- 📈 **Métricas y Reportes:** Gráficos analíticos de *Time to Hire*, fuentes de atracción de talento y embudo de conversión en cada instancia.
- 🔐 **Autenticación y Seguridad:** Soporte completo para Supabase Auth (correo/contraseña y Google OAuth) y Modo Local Demo para presentaciones sin configuración externa.
- 🎨 **Experiencia de Usuario Pulida:** Paleta armónica 60-30-10 (`#FAF4EC`, `#11314E`, `#EC623E`), transiciones suaves y componentes accesibles.

---

## 🖼️ Galería de Capturas

<table width="100%">
  <tr>
    <td width="50%" align="center">
      <img src="public/screenshots/Screenshot_5.png" alt="Resumen General y Dashboard" width="100%" />
      <br />
      <em>Panel Principal de Métricas y KPIs</em>
    </td>
    <td width="50%" align="center">
      <img src="public/screenshots/Screenshot_6.png" alt="Gestión de Vacantes" width="100%" />
      <br />
      <em>Administración de Búsquedas Laborales</em>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="public/screenshots/Screenshot_7.png" alt="Pipeline ATS" width="100%" />
      <br />
      <em>Pipeline Visual por Etapas de Postulación</em>
    </td>
    <td width="50%" align="center">
      <img src="public/screenshots/Screenshot_8.png" alt="Base de Candidatos" width="100%" />
      <br />
      <em>Base de Talentos y Filtros Inteligentes</em>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="public/screenshots/Screenshot_9.png" alt="Entrevistas y Citaciones" width="100%" />
      <br />
      <em>Coordinación y Calificación de Entrevistas</em>
    </td>
    <td width="50%" align="center">
      <img src="public/screenshots/Screenshot_10.png" alt="Reportes e Indicadores" width="100%" />
      <br />
      <em>Analíticas y Métricas de Rendimiento</em>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="public/screenshots/Screenshot_11.png" alt="Portal de Acceso" width="70%" />
      <br />
      <em>Acceso Seguro y Creación de Cuenta</em>
    </td>
  </tr>
</table>

---

## 🛠️ Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend Core** | [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/) |
| **Estilos & UI** | [Tailwind CSS v4](https://tailwindcss.com/), [Lucide React](https://lucide.dev/) |
| **Bundler & Tooling** | [Vite 6](https://vitejs.dev/) |
| **Enrutamiento** | [React Router DOM v7](https://reactrouter.com/) |
| **Visualización de Datos** | [Recharts](https://recharts.org/) |
| **Visor de Documentos** | [PDF.js](https://mozilla.github.io/pdf.js/) |
| **Backend & Base de Datos** | [Supabase](https://supabase.com/) (PostgreSQL Cloud, Auth, Storage) |

---

## 🚀 Instalación y Puesta en Marcha

### Prerrequisitos
- **Node.js** (v18.0 o superior)
- Gestor de paquetes **pnpm**, **npm** o **yarn**

### 1. Clonar el Repositorio
```bash
git clone https://github.com/tu-usuario/hireflow.git
cd hireflow
```

### 2. Instalar Dependencias
```bash
pnpm install
```

### 3. Configurar Variables de Entorno (Opcional para Supabase)
Creá un archivo `.env` en la raíz del proyecto tomando como referencia las credenciales de tu proyecto de Supabase:

```env
VITE_SUPABASE_URL=tu_supabase_project_url
VITE_SUPABASE_ANON_KEY=tu_supabase_anon_key
```

> **Nota:** Si no configuras las variables de Supabase, HireFlow se iniciará automáticamente en **Modo Seguro Local Demo**, permitiendo explorar todas las funcionalidades sin requerir servicios en la nube.

### 4. Iniciar Servidor de Desarrollo
```bash
pnpm run dev
```
La aplicación estará disponible en `http://localhost:5173`.

### 5. Compilar para Producción
```bash
pnpm run build
```

---

## 📂 Estructura del Proyecto

```text
HireFlow/
├── public/
│   ├── favicon.svg
│   └── screenshots/          # Galería de imágenes y vistas de la app
├── src/
│   ├── components/           # Modales, navegación, layout y widgets UI
│   ├── context/              # Contextos globales (Auth, Data, Toast)
│   ├── data/                 # Datos iniciales para modo demo offline
│   ├── hooks/                # Custom hooks (animaciones, dropdowns)
│   ├── lib/                  # Clientes Supabase, permisos y utilidades
│   ├── pages/                # Vistas principales (Dashboard, Jobs, Pipeline, etc.)
│   ├── types/                # Definiciones de TypeScript
│   ├── App.tsx               # Configuración de rutas y providers
│   └── main.tsx              # Punto de entrada
├── supabase_schema.sql       # Script DDL completo de PostgreSQL
├── package.json
└── vite.config.ts
```

---

## 📄 Licencia

Este proyecto se encuentra bajo la licencia [MIT](LICENSE).

---

<p align="center">
  Desarrollado con dedicación por <strong>WaveFrame Studio</strong>.
</p>
