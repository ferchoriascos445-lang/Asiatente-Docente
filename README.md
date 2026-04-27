# 🎓 SkillPath AI: Asistente Docente Integral

**SkillPath AI** es una plataforma avanzada diseñada para transformar la labor docente mediante la integración de Inteligencia Artificial (**Llama-3.3-70b** vía Groq) y una arquitectura técnica sólida. El sistema automatiza la creación de planes de clase, evaluaciones con Taxonomía de Bloom e informes de desempeño, alineándose con los lineamientos del Ministerio de Educación Nacional (MEN) de Colombia.

---

## 🚀 Estado del Proyecto

### ✅ Logros Actuales
* **IA Pedagógica:** Prompts optimizados bajo la Taxonomía de Bloom para asegurar rigor académico.
* **UI/UX Moderna:** Implementación de `framer-motion` para transiciones y `headlessui` para componentes accesibles.
* **Visualización de Datos:** Estadísticas de rendimiento estudiantil integradas con `Recharts`.
* **Exportación:** Generación funcional de documentos en formato `.docx`.
* **Personalización:** Soporte nativo para modo oscuro y branding institucional.

### 🛠️ En Desarrollo (Roadmap Crítico)
* **Migración Arquitectural:** Refactorización del archivo `page.tsx` (2114 líneas) hacia componentes atómicos y hooks especializados.
* **Sistema de Persistencia:** Transición de `localStorage` hacia un backend con PostgreSQL/Supabase.
* **Robustez de IA:** Implementación de *System Prompts* dinámicos y manejo de streaming (SSE) para mejorar la UX.

---

## 🏗️ Arquitectura Técnica

### Frontend
* **Framework:** Next.js / React
* **Estilos:** Tailwind CSS
* **Animaciones:** Framer Motion
* **Estado:** React Hooks (Context API / Zustand en camino)

### Backend & Datos (Stack Propuesto)
* **Lenguaje/Framework:** Java con Spring Boot (Arquitectura Limpia)
* **Base de Datos:** SQL (PostgreSQL para persistencia de planes y notas)
* **IA:** Integración con Groq (Modelos Llama-3.3-70b)

---

## ⚠️ Desafíos Técnicos y Soluciones

| Problema | Impacto | Solución Programada |
| :--- | :--- | :--- |
| **Persistencia Volátil** | Crítico | Migrar de `localStorage` a base de datos SQL. |
| **Diálogos Nativos** | UX Crítico | Reemplazar `window.prompt/alert` por Modales y Toasts (`Sonner`). |
| **Falta de System Prompt** | Consistencia | Definir roles de "Asistente Pedagógico" en el backend. |
| **Monolito de UI** | Mantenimiento | Descomponer la vista principal en componentes reutilizables. |

---

## 🛠️ Instalación y Configuración

1. **Clonar el repositorio:**
   ```bash
   git clone [https://github.com/ferchoriascos445-lang/Asiatente-Docente.git](https://github.com/ferchoriascos445-lang/Asiatente-Docente.git)
