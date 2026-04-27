'use client';

import { useState, useEffect, useRef } from 'react';
import { BookOpen, Plus, Sparkles, Calendar, ClipboardCheck, Users, Settings, Download, Eye, Trash2, Edit2, Save, X as XIcon, Moon, Sun, TrendingUp, Award, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from '@/components/Modal';
import StatsCard from '@/components/StatsCard';
import SubjectCardEnhanced from '@/components/SubjectCardEnhanced';
import { formatForDisplay } from '@/lib/textUtils';
import { exportLessonToPDF, exportLessonToWord, exportEvaluationToPDF, exportEvaluationToWord } from '@/lib/exportUtils';
import { exportReportToWord } from '@/lib/exportReportToWord';
import { useTheme } from '@/lib/ThemeContext';
import { FileDown, FileText } from 'lucide-react';
import { saveLogo, getLogo } from '@/lib/logoStorage';
import { Upload, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';

interface Subject {
  id: number;
  name: string;
  grade: string;
  topics: string[];
  lessons: Lesson[];
  evaluations: Evaluation[];
  grades: Grade[];
  adaptations: Adaptation[];
}

interface Lesson {
  id: number;
  date: string;
  topics: string;
  content: string;
}

interface Evaluation {
  id: number;
  date: string;
  topic: string;
  content: string;
}

interface Grade {
  id: number;
  studentName: string;
  grade: number;
  activity: string;
  date: string;
}

interface Adaptation {
  id: number;
  date: string;
  studentInfo: string;
  topic: string;
  content: string;
}

export default function Dashboard() {
  const { theme, toggleTheme } = useTheme();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [semester, setSemester] = useState('2025-1');
  const [loading, setLoading] = useState(false);

  const [hasLogo, setHasLogo] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Estados para modales
  const [showLessonsModal, setShowLessonsModal] = useState(false);
  const [showEvaluationsModal, setShowEvaluationsModal] = useState(false);
  const [showGradesModal, setShowGradesModal] = useState(false);
  const [showAdaptationsModal, setShowAdaptationsModal] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  // Estados para edición
  const [editingLessonId, setEditingLessonId] = useState<number | null>(null);
  const [editingEvaluationId, setEditingEvaluationId] = useState<number | null>(null);
  const [editingContent, setEditingContent] = useState('');

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [semester]);

  const loadData = () => {
    try {
      const saved = localStorage.getItem(`subjects_${semester}`);
      if (saved) {
        setSubjects(JSON.parse(saved));
      } else {
        setSubjects([]);
      }
    } catch (error) {
      console.log('No hay datos previos');
      setSubjects([]);
    }
  };

  const saveData = (newSubjects: Subject[]) => {
    try {
      localStorage.setItem(`subjects_${semester}`, JSON.stringify(newSubjects));
    } catch (error) {
      console.error('Error guardando:', error);
    }
  };

  useEffect(() => {
    setHasLogo(!!getLogo());
  }, []);

  // Calcular estadísticas
  const totalLessons = subjects.reduce((sum, s) => sum + s.lessons.length, 0);
  const totalEvaluations = subjects.reduce((sum, s) => sum + s.evaluations.length, 0);
  const totalGrades = subjects.reduce((sum, s) => sum + s.grades.length, 0);
  const totalAdaptations = subjects.reduce((sum, s) => sum + s.adaptations.length, 0);

  // Obtiene los datos del logo almacenado como { base64, mimeType } o null
  const getLogoData = (): { base64: string; mimeType: string } | null => {
    const dataUrl = getLogo();
    if (!dataUrl) return null;
    const [header, base64] = dataUrl.split(',');
    const mimeType = header.match(/:(.*?);/)?.[1] ?? 'image/png';
    return { base64, mimeType };
  };

  const addSubject = () => {
    const name = prompt('Nombre de la asignatura:');
    const grade = prompt('Grado (ej: 5°, 10°):');

    if (name && grade) {
      const newSubjects: Subject[] = [...subjects, {
        id: Date.now(),
        name,
        grade,
        topics: [],
        lessons: [],
        evaluations: [],
        grades: [],
        adaptations: []
      }];
      setSubjects(newSubjects);
      saveData(newSubjects);
    }
  };

  const deleteSubject = (subjectId: number) => {
    if (confirm('¿Estás seguro de eliminar esta asignatura?')) {
      const newSubjects = subjects.filter(s => s.id !== subjectId);
      setSubjects(newSubjects);
      saveData(newSubjects);
    }
  };

  const generateLessonPlan = async (subject: Subject) => {
    const topics = prompt('¿Qué temas quieres cubrir esta semana? (separados por comas)');
    if (!topics) return;

    const books = prompt('¿De qué libro(s) o material bibliográfico quieres basarte? (Opcional - presiona Cancelar si no tienes)');

    setLoading(true);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Actúa como un pedagogo experto con formación en didáctica universitaria y magisterio educativo. Crea un plan de clase semanal académicamente riguroso y fundamentado en teorías pedagógicas contemporáneas.

INFORMACIÓN DEL CURSO:
Asignatura: ${subject.name}
Nivel educativo: ${subject.grade}
Temas a desarrollar: ${topics}
${books ? `Material bibliográfico de referencia: ${books}` : 'Material bibliográfico: A determinar por el docente según disponibilidad'}

ESTRUCTURA METODOLÓGICA REQUERIDA:

FUNDAMENTACIÓN PEDAGÓGICA:
- Justificación teórica del abordaje didáctico
- Competencias y habilidades del siglo XXI a desarrollar
- Conexión con el currículo nacional y estándares educativos

OBJETIVOS DE APRENDIZAJE (Taxonomía de Bloom revisada):
- Objetivo conceptual (Saber): [Conocimiento disciplinar]
- Objetivo procedimental (Saber hacer): [Habilidades y destrezas]
- Objetivo actitudinal (Saber ser): [Valores y actitudes]

PLANIFICACIÓN SEMANAL DETALLADA:

LUNES - Fase de Motivación y Diagnóstico
Tiempo total: 60 minutos
Objetivo específico: [Activar conocimientos previos y evaluar saberes iniciales]
Actividad inicial (15 min): [Estrategia de enganche y motivación]
Desarrollo (35 min): [Actividad diagnóstica y exploración conceptual]
Metodología: [Aprendizaje basado en indagación / Método socrático]
Recursos didácticos: [Materiales específicos y tecnológicos]
Evaluación formativa: [Instrumento y criterios de observación]
${books ? `Referencias bibliográficas: ${books} - Capítulo/páginas específicas` : 'Bibliografía sugerida: [Indicar fuentes académicas relevantes]'}

MARTES - Fase de Desarrollo Conceptual
Tiempo total: 60 minutos
Objetivo específico: [Construir comprensión profunda del concepto]
Actividad inicial (10 min): [Recuperación de aprendizajes previos]
Desarrollo (40 min): [Exposición dialogada y construcción colaborativa]
Metodología: [Constructivismo social / Aprendizaje significativo]
Recursos didácticos: [Materiales concretos, digitales y visuales]
Evaluación formativa: [Técnicas de questioning y feedback]
${books ? `Referencias bibliográficas: ${books} - Secciones relevantes` : 'Bibliografía sugerida: [Fuentes primarias y secundarias]'}

MIÉRCOLES - Fase de Aplicación y Práctica
Tiempo total: 60 minutos
Objetivo específico: [Transferir conocimientos a contextos prácticos]
Actividad inicial (10 min): [Andamiaje cognitivo]
Desarrollo (45 min): [Talleres prácticos y resolución de problemas]
Metodología: [Aprendizaje basado en problemas / Método de casos]
Recursos didácticos: [Guías de trabajo, simulaciones, laboratorios]
Evaluación formativa: [Rúbricas analíticas de desempeño]
${books ? `Referencias bibliográficas: ${books} - Ejercicios y aplicaciones` : 'Bibliografía sugerida: [Manuales de ejercitación]'}

JUEVES - Fase de Profundización y Análisis Crítico
Tiempo total: 60 minutos
Objetivo específico: [Desarrollar pensamiento crítico y metacognición]
Actividad inicial (10 min): [Activación metacognitiva]
Desarrollo (45 min): [Análisis de casos, debates estructurados]
Metodología: [Pensamiento visible / Método socrático avanzado]
Recursos didácticos: [Estudios de caso, artículos científicos]
Evaluación formativa: [Escalas de observación de pensamiento crítico]
${books ? `Referencias bibliográficas: ${books} - Lecturas complementarias críticas` : 'Bibliografía sugerida: [Artículos de investigación y análisis]'}

VIERNES - Fase de Síntesis y Evaluación Integradora
Tiempo total: 60 minutos
Objetivo específico: [Integrar aprendizajes y demostrar competencias]
Actividad inicial (10 min): [Organizadores gráficos de síntesis]
Desarrollo (40 min): [Proyecto integrador o evaluación auténtica]
Metodología: [Evaluación auténtica / Aprendizaje basado en proyectos]
Recursos didácticos: [Rúbricas, portafolios, presentaciones]
Evaluación sumativa: [Instrumento de evaluación integral]
Metacognición (10 min): [Reflexión sobre el proceso de aprendizaje]

EVALUACIÓN INTEGRAL DEL APRENDIZAJE:
Criterios de evaluación:
- Dominio conceptual (30%)
- Aplicación práctica (30%)
- Pensamiento crítico (20%)
- Colaboración y comunicación (10%)
- Metacognición y autoevaluación (10%)

Instrumentos de evaluación:
- Rúbricas analíticas
- Listas de cotejo
- Portafolios de evidencias
- Evaluaciones auténticas

RECURSOS BIBLIOGRÁFICOS Y DIDÁCTICOS:
${books ? `
Bibliografía principal:
- ${books}

Bibliografía complementaria:
[Sugerir 2-3 fuentes académicas adicionales relevantes]
` : `
Bibliografía recomendada:
[Listar 3-5 fuentes académicas de alta calidad: libros de texto universitarios, artículos de revistas indexadas, documentos de investigación educativa]
`}

Recursos digitales:
[Plataformas educativas, simuladores, bases de datos académicas]

ADAPTACIONES Y ATENCIÓN A LA DIVERSIDAD:
- Diferenciación por niveles de complejidad
- Apoyo para estudiantes con NEE
- Extensión para estudiantes avanzados

TAREA PARA CASA - Aprendizaje Autónomo:
[Actividad que promueva la investigación independiente, el pensamiento crítico y la aplicación a contextos reales. Debe incluir indicaciones claras, criterios de evaluación y conexión con los objetivos de aprendizaje]

NOTAS METODOLÓGICAS:
- Mantener enfoque constructivista y centrado en el estudiante
- Promover aprendizaje activo y significativo
- Integrar tecnología de manera pedagógicamente fundamentada
- Fomentar metacognición y autorregulación del aprendizaje

FORMATO REQUERIDO:
- NO uses asteriscos, negritas ni formato markdown
- Usa guiones (-) para listas
- Escribe en lenguaje académico profesional
- Fundamenta las decisiones pedagógicas
- Incluye referencias bibliográficas específicas`
        })
      });

      const data = await response.json();

      const newLesson: Lesson = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        topics: topics,
        content: data.content
      };

      const updatedSubjects = subjects.map(s =>
        s.id === subject.id
          ? { ...s, lessons: [...s.lessons, newLesson] }
          : s
      );

      setSubjects(updatedSubjects);
      saveData(updatedSubjects);
      toast.success('¡Plan de clase generado exitosamente!');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al generar el plan de clase');
    }

    setLoading(false);
  };

  const generateEvaluation = async (subject: Subject) => {
    const topic = prompt('¿Sobre qué tema es la evaluación?');
    if (!topic) return;

    const books = prompt('¿De qué libro(s) o material bibliográfico se basa? (Opcional)');

    setLoading(true);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Actúa como un experto en evaluación educativa con formación en docimología y psicometría. Crea una evaluación académica rigurosa, válida y confiable que permita medir aprendizajes significativos.

INFORMACIÓN DE LA EVALUACIÓN:
Asignatura: ${subject.name}
Nivel educativo: ${subject.grade}
Tema de evaluación: ${topic}
${books ? `Material bibliográfico de referencia: ${books}` : 'Material de referencia: Estándares curriculares nacionales'}

PRINCIPIOS DE EVALUACIÓN:
- Validez: Evalúa lo que realmente se enseñó
- Confiabilidad: Resultados consistentes y objetivos
- Autenticidad: Situaciones contextualizadas y relevantes
- Equidad: Accesible para todos los estudiantes
- Retroalimentación: Orientada al aprendizaje continuo

═══════════════════════════════════════════════════
SECCIÓN I: PREGUNTAS DE SELECCIÓN MÚLTIPLE
═══════════════════════════════════════════════════
Instrucciones: Selecciona la opción correcta marcando con un círculo la letra correspondiente. Cada pregunta vale 4 puntos.

[Elabora 5 preguntas que evalúen niveles cognitivos ascendentes según Taxonomía de Bloom]

1. [Pregunta nivel RECORDAR - conocimiento factual]
   A. [Distractor plausible basado en concepto erróneo común]
   B. [Distractor plausible con error conceptual sutil]
   C. [RESPUESTA CORRECTA con fundamento teórico]
   D. [Distractor plausible con confusión terminológica]

2. [Pregunta nivel COMPRENDER - interpretación de conceptos]
   A. [Distractor que confunde causa-efecto]
   B. [RESPUESTA CORRECTA que demuestra comprensión]
   C. [Distractor con generalización incorrecta]
   D. [Distractor con aplicación errónea del concepto]

3. [Pregunta nivel APLICAR - transferencia a nuevos contextos]
   A. [Distractor con procedimiento incompleto]
   B. [Distractor con error en la aplicación]
   C. [RESPUESTA CORRECTA con aplicación adecuada]
   D. [Distractor con confusión de variables]

4. [Pregunta nivel ANALIZAR - descomposición y relaciones]
   A. [RESPUESTA CORRECTA identificando relaciones causales]
   B. [Distractor con análisis superficial]
   C. [Distractor que confunde correlación con causalidad]
   D. [Distractor con análisis parcial]

5. [Pregunta nivel EVALUAR - juicio crítico fundamentado]
   A. [Distractor con criterio inadecuado]
   B. [Distractor con valoración subjetiva]
   C. [RESPUESTA CORRECTA con justificación epistemológica]
   D. [Distractor con razonamiento incompleto]

═══════════════════════════════════════════════════
SECCIÓN II: PREGUNTAS DE DESARROLLO CORTO
═══════════════════════════════════════════════════
Instrucciones: Desarrolla respuestas claras y fundamentadas en 5-7 líneas. Cada pregunta vale 8 puntos.

1. [Pregunta que requiere EXPLICACIÓN de conceptos clave con ejemplos]
   
   Criterios de evaluación:
   - Precisión conceptual (3 pts)
   - Uso de terminología disciplinar (2 pts)
   - Ejemplificación pertinente (2 pts)
   - Coherencia argumentativa (1 pt)

   _________________________________________
   _________________________________________
   _________________________________________
   _________________________________________
   _________________________________________

2. [Pregunta que requiere COMPARACIÓN entre teorías o enfoques]
   
   Criterios de evaluación:
   - Identificación de similitudes (2 pts)
   - Identificación de diferencias (2 pts)
   - Análisis crítico (3 pts)
   - Conclusión fundamentada (1 pt)

   _________________________________________
   _________________________________________
   _________________________________________
   _________________________________________
   _________________________________________

3. [Pregunta que requiere ARGUMENTACIÓN sobre implicaciones prácticas]
   
   Criterios de evaluación:
   - Claridad de la tesis (2 pts)
   - Solidez argumentativa (3 pts)
   - Evidencia o ejemplos (2 pts)
   - Conclusión coherente (1 pt)

   _________________________________________
   _________________________________________
   _________________________________________
   _________________________________________
   _________________________________________

═══════════════════════════════════════════════════
SECCIÓN III: PREGUNTAS DE ANÁLISIS Y APLICACIÓN
═══════════════════════════════════════════════════
Instrucciones: Analiza las situaciones presentadas y desarrolla respuestas que demuestren pensamiento crítico y aplicación del conocimiento. Cada pregunta vale 15 puntos.

1. CASO DE ESTUDIO: [Presenta una situación real, auténtica y compleja relacionada con el tema]

   Preguntas de análisis:
   a) Identifica los elementos clave del caso y su interrelación (5 pts)
   b) Aplica los conceptos estudiados para explicar la situación (5 pts)
   c) Propón una solución fundamentada teóricamente (5 pts)

   _________________________________________
   _________________________________________
   _________________________________________
   _________________________________________
   _________________________________________
   _________________________________________
   _________________________________________

2. PROBLEMA DE APLICACIÓN: [Plantea un problema que requiera síntesis y creatividad]

   Se requiere:
   a) Diagnóstico de la problemática (5 pts)
   b) Propuesta de intervención con justificación teórica (7 pts)
   c) Predicción de resultados esperados (3 pts)

   _________________________________________
   _________________________________________
   _________________________________________
   _________________________________________
   _________________________________________
   _________________________________________
   _________________________________________

═══════════════════════════════════════════════════
SECCIÓN IV: RÚBRICA DE CALIFICACIÓN
═══════════════════════════════════════════════════

DISTRIBUCIÓN DE PUNTAJES:

Sección I - Selección Múltiple:
- 5 preguntas × 4 puntos = 20 puntos

Sección II - Desarrollo Corto:
- 3 preguntas × 8 puntos = 24 puntos

Sección III - Análisis y Aplicación:
- 2 preguntas × 15 puntos = 30 puntos

Sección IV - Actividad de Retroalimentación:
- 1 proyecto × 26 puntos = 26 puntos

TOTAL: 100 puntos

ESCALA DE CALIFICACIÓN:
- Excelente: 90-100 puntos (Dominio superior)
- Sobresaliente: 80-89 puntos (Dominio alto)
- Aceptable: 70-79 puntos (Dominio básico)
- Insuficiente: 60-69 puntos (Dominio mínimo)
- Deficiente: 0-59 puntos (No alcanza el dominio esperado)

═══════════════════════════════════════════════════
SECCIÓN V: ACTIVIDAD DE RETROALIMENTACIÓN PARA CASA
═══════════════════════════════════════════════════

PROYECTO INTEGRADOR: [Título del proyecto]

Objetivo: [Consolidar y profundizar los aprendizajes mediante investigación aplicada]

Descripción de la actividad:
[Proyecto que requiera investigación, análisis crítico y creatividad. Debe ser auténtico, relevante y desafiante]

Productos esperados:
1. [Producto 1 con especificaciones claras]
2. [Producto 2 que demuestre comprensión profunda]
3. [Producto 3 que evidencie aplicación práctica]

Criterios de evaluación (26 puntos):

Investigación documental (8 pts):
- Excelente (7-8): Consulta fuentes académicas diversas y actuales
- Bueno (5-6): Consulta fuentes adecuadas con algunas limitaciones
- Aceptable (3-4): Fuentes básicas con información incompleta
- Insuficiente (0-2): Fuentes inadecuadas o no académicas

Análisis crítico (8 pts):
- Excelente (7-8): Análisis profundo con argumentación sólida
- Bueno (5-6): Análisis adecuado con argumentación parcial
- Aceptable (3-4): Análisis superficial con argumentación básica
- Insuficiente (0-2): Análisis descriptivo sin argumentación

Aplicación práctica (6 pts):
- Excelente (5-6): Propuesta innovadora y viable
- Bueno (3-4): Propuesta adecuada con viabilidad
- Aceptable (2): Propuesta básica poco desarrollada
- Insuficiente (0-1): Propuesta inadecuada o inviable

Presentación y comunicación (4 pts):
- Excelente (4): Presentación profesional, clara y coherente
- Bueno (3): Presentación adecuada con claridad
- Aceptable (2): Presentación básica comprensible
- Insuficiente (0-1): Presentación deficiente o confusa

${books ? `
Bibliografía obligatoria para consultar:
- ${books}
` : ''}

Bibliografía complementaria sugerida:
[Listar 3-5 fuentes académicas de consulta: artículos científicos, libros especializados, recursos digitales académicos]

Fecha de entrega: [Una semana después de la evaluación]
Formato de entrega: [Especificar: digital, impreso, presentación, etc.]

═══════════════════════════════════════════════════
ANEXO: RESPUESTAS CORRECTAS (Solo para el docente)
═══════════════════════════════════════════════════

SECCIÓN I - Selección Múltiple:
1. C - [Breve justificación del por qué es correcta]
2. B - [Justificación epistemológica]
3. C - [Fundamentación teórica]
4. A - [Explicación del criterio de corrección]
5. C - [Argumentación pedagógica]

SECCIÓN II - Respuestas esperadas:
[Para cada pregunta, incluir elementos clave que debe contener una respuesta excelente]

SECCIÓN III - Criterios de valoración:
[Indicadores de desempeño para evaluar de manera objetiva]

NOTAS PARA LA CORRECCIÓN:
- Utilizar retroalimentación formativa
- Identificar errores conceptuales comunes
- Proporcionar comentarios constructivos
- Sugerir recursos para mejora

FORMATO REQUERIDO:
- NO usar asteriscos ni formato markdown
- Usar guiones (-) para listas
- Lenguaje académico y profesional
- Instrucciones claras y precisas
- Fundamentación pedagógica explícita`
        })
      });

      const data = await response.json();

      const newEval: Evaluation = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        topic: topic,
        content: data.content
      };

      const updatedSubjects = subjects.map(s =>
        s.id === subject.id
          ? { ...s, evaluations: [...s.evaluations, newEval] }
          : s
      );

      setSubjects(updatedSubjects);
      saveData(updatedSubjects);
      toast.success('¡Evaluación generada exitosamente!');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al generar la evaluación');
    }

    setLoading(false);
  };

  const addGrades = (subject: Subject) => {
    const studentName = prompt('Nombre del estudiante:');
    const grade = prompt('Nota (0-100):');
    const activity = prompt('Actividad evaluada:');

    if (studentName && grade && activity) {
      const newGrade: Grade = {
        id: Date.now(),
        studentName,
        grade: parseFloat(grade),
        activity,
        date: new Date().toLocaleDateString()
      };

      const updatedSubjects = subjects.map(s =>
        s.id === subject.id
          ? { ...s, grades: [...s.grades, newGrade] }
          : s
      );

      setSubjects(updatedSubjects);
      saveData(updatedSubjects);
      toast.success('Nota registrada');
    }
  };

  const generateAdaptation = async (subject: Subject) => {
    const studentInfo = prompt('Describe las necesidades educativas del estudiante (NEE, ritmo de aprendizaje, estilo cognitivo, barreras de aprendizaje):');
    const currentTopic = prompt('¿Qué tema está desarrollando la clase actualmente?');

    if (!studentInfo || !currentTopic) return;

    setLoading(true);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Actúa como un especialista en educación inclusiva y diferenciación curricular con formación en neuroeducación y didáctica diferenciada. Crea un plan de adaptación curricular individualizado (ACI) fundamentado en principios de diseño universal para el aprendizaje (DUA).

INFORMACIÓN DEL ESTUDIANTE Y CONTEXTO:
Asignatura: ${subject.name}
Nivel educativo: ${subject.grade}
Tema curricular: ${currentTopic}
Perfil del estudiante: ${studentInfo}

PRINCIPIOS ORIENTADORES:
- Educación inclusiva y equidad educativa
- Diseño Universal para el Aprendizaje (DUA)
- Zona de Desarrollo Próximo (Vygotsky)
- Diferenciación por contenido, proceso y producto
- Respeto a los ritmos y estilos de aprendizaje
- Evaluación auténtica y formativa

═══════════════════════════════════════════════════
SECCIÓN I: EVALUACIÓN DIAGNÓSTICA PERSONALIZADA
═══════════════════════════════════════════════════

Objetivo: Identificar el nivel actual de desarrollo, fortalezas, intereses y barreras de aprendizaje del estudiante.

A. EVALUACIÓN DE CONOCIMIENTOS PREVIOS

Actividad diagnóstica adaptada:
[Diseña una actividad de evaluación inicial simplificada y accesible que permita identificar saberes previos sin generar frustración]

Criterios de observación:
- Nivel de comprensión conceptual
- Habilidades procedimentales actuales
- Estrategias cognitivas que utiliza
- Tiempo de respuesta y procesamiento
- Nivel de autonomía en la tarea
- Canales sensoriales preferentes

B. IDENTIFICACIÓN DE FORTALEZAS Y BARRERAS

Fortalezas identificadas:
[Listar capacidades, intereses y estilos de aprendizaje que pueden aprovecharse como punto de partida]

Barreras de aprendizaje:
[Identificar obstáculos específicos: cognitivos, emocionales, sensoriales, comunicativos, contextuales]

Apoyos requeridos:
[Determinar nivel y tipo de andamiaje necesario]

═══════════════════════════════════════════════════
SECCIÓN II: OBJETIVOS DE APRENDIZAJE ADAPTADOS
═══════════════════════════════════════════════════

OBJETIVOS GENERALES DEL CURSO (Sin modificar):
[Mantener los objetivos curriculares generales del nivel]

OBJETIVOS ESPECÍFICOS ADAPTADOS (Diferenciados):

Objetivo 1 - Nivel básico alcanzable:
[Objetivo ajustado al nivel de desarrollo actual del estudiante]
Indicador de logro: [Criterio observable y medible]

Objetivo 2 - Nivel intermedio progresivo:
[Objetivo que representa desafío alcanzable con apoyo]
Indicador de logro: [Evidencia de avance]

Objetivo 3 - Nivel avanzado aspiracional:
[Objetivo a largo plazo conectado con el currículo general]
Indicador de logro: [Meta de desarrollo]

═══════════════════════════════════════════════════
SECCIÓN III: ADAPTACIONES METODOLÓGICAS
═══════════════════════════════════════════════════

A. ADAPTACIONES DE ACCESO (Cómo enseñar)

Modificaciones en la presentación de la información:
- [Estrategia 1: Uso de múltiples formatos - visual, auditivo, kinestésico]
- [Estrategia 2: Simplificación del lenguaje sin perder rigor conceptual]
- [Estrategia 3: Organización de la información con esquemas, mapas conceptuales]
- [Estrategia 4: Uso de ejemplos concretos y cercanos a la experiencia]
- [Estrategia 5: Segmentación de contenidos en unidades manejables]

Modificaciones en la interacción y participación:
- [Estrategia 1: Trabajo en parejas o grupos pequeños con roles definidos]
- [Estrategia 2: Tiempos extendidos para procesamiento y respuesta]
- [Estrategia 3: Uso de tecnologías asistivas si es necesario]
- [Estrategia 4: Feedback inmediato y específico]
- [Estrategia 5: Rutinas predecibles y estructuradas]

B. ACTIVIDADES DIFERENCIADAS POR COMPLEJIDAD

NIVEL 1 - Actividades de consolidación básica:
[Ejercicios simplificados que aseguren comprensión fundamental]
Tiempo estimado: [Especificar]
Material de apoyo: [Detallar recursos concretos]

NIVEL 2 - Actividades de desarrollo intermedio:
[Tareas que amplíen gradualmente la complejidad]
Tiempo estimado: [Especificar]
Material de apoyo: [Detallar recursos]

NIVEL 3 - Actividades de extensión (opcional):
[Desafíos adicionales si el estudiante avanza más rápido]
Tiempo estimado: [Especificar]
Material de apoyo: [Detallar recursos]

C. ESTRATEGIAS PARA NO AFECTAR AL GRUPO

Organización del aula:
- Trabajo simultáneo diferenciado: Mientras el grupo realiza actividad X, el estudiante trabaja en actividad X adaptada
- Grupos flexibles: Formación de grupos heterogéneos donde todos contribuyen
- Tutoría entre pares: Compañeros de apoyo con roles rotativos
- Estaciones de aprendizaje: Diferentes niveles de complejidad en el aula

Gestión del tiempo:
- Inicio conjunto: Todos comienzan con la misma introducción
- Desarrollo diferenciado: Actividades paralelas con diferentes niveles
- Cierre integrador: Todos comparten aprendizajes al final

═══════════════════════════════════════════════════
SECCIÓN IV: MATERIALES Y RECURSOS ADAPTADOS
═══════════════════════════════════════════════════

A. MATERIAL DIDÁCTICO ESPECÍFICO

Recursos impresos:
- [Guías de trabajo simplificadas con instrucciones paso a paso]
- [Organizadores gráficos parcialmente completados]
- [Glosario visual con términos clave]
- [Fichas de refuerzo con gradación de dificultad]

Recursos tecnológicos:
- [Software educativo específico]
- [Aplicaciones interactivas adaptadas]
- [Videos explicativos cortos y claros]
- [Audiolibros o lecturas grabadas]

Recursos manipulativos:
- [Materiales concretos para representar conceptos abstractos]
- [Modelos, maquetas, objetos reales]
- [Juegos didácticos adaptados]

B. BIBLIOGRAFÍA ADAPTADA

Textos principales simplificados:
[Versiones adaptadas del material bibliográfico del curso con vocabulario accesible]

Lecturas complementarias:
[Libros ilustrados, cómics educativos, infografías sobre el tema]

Recursos digitales:
[Páginas web educativas con contenido multimedia accesible]

═══════════════════════════════════════════════════
SECCIÓN V: EVALUACIÓN DIFERENCIADA
═══════════════════════════════════════════════════

A. INSTRUMENTOS DE EVALUACIÓN ADAPTADOS

Evaluación de proceso (Formativa):
- Observación sistemática con lista de cotejo simplificada
- Portafolio de evidencias con criterios flexibles
- Autoevaluación con pictogramas o escalas visuales
- Retroalimentación continua verbal y escrita

Evaluación de producto (Sumativa):
- Pruebas adaptadas con:
  * Menos ítems pero representativos
  * Formato visual y espaciado
  * Opciones de respuesta múltiple simplificadas
  * Tiempo extendido
  * Posibilidad de respuesta oral

B. CRITERIOS DE EVALUACIÓN DIFERENCIADOS

Mantener:
- Los mismos contenidos esenciales del currículo
- El rigor académico apropiado al nivel

Adaptar:
- El nivel de complejidad de las tareas
- La cantidad de contenido a evaluar
- Los formatos de presentación
- Los tiempos de ejecución

C. RÚBRICA DE EVALUACIÓN PERSONALIZADA

Dimensión 1 - Comprensión conceptual:
- Excelente: [Criterio adaptado al nivel del estudiante]
- Bueno: [Criterio alcanzable]
- En desarrollo: [Criterio que muestra progreso]
- Requiere apoyo: [Criterio que indica necesidad de refuerzo]

Dimensión 2 - Aplicación práctica:
[Criterios específicos graduados]

Dimensión 3 - Autonomía y autorregulación:
[Criterios de seguimiento del proceso]

═══════════════════════════════════════════════════
SECCIÓN VI: SEGUIMIENTO Y AJUSTES
═══════════════════════════════════════════════════

A. PLAN DE MONITOREO

Frecuencia de evaluación: [Semanal / Quincenal]

Indicadores de progreso:
- [Indicador 1 observable]
- [Indicador 2 medible]
- [Indicador 3 específico]

Registro de avances:
[Formato o bitácora para documentar logros y dificultades]

B. CRITERIOS PARA AJUSTE DEL PLAN

Señales de que el plan funciona:
- El estudiante muestra motivación y engagement
- Se observan avances en los objetivos propuestos
- Disminuye la frustración y aumenta la autonomía
- Participa activamente en las actividades

Señales de que requiere modificación:
- Frustración persistente o desmotivación
- Estancamiento en los aprendizajes
- Desfase creciente con el grupo
- Necesidad de apoyos no previstos

C. COMUNICACIÓN CON FAMILIA Y EQUIPO

Información a compartir:
- Objetivos adaptados y razones pedagógicas
- Estrategias que pueden replicarse en casa
- Avances y celebración de logros
- Áreas que requieren refuerzo

Frecuencia de comunicación: [Especificar]

═══════════════════════════════════════════════════
SECCIÓN VII: FUNDAMENTACIÓN TEÓRICA
═══════════════════════════════════════════════════

Este plan de adaptación se fundamenta en:

Diseño Universal para el Aprendizaje (DUA):
- Múltiples medios de representación
- Múltiples medios de acción y expresión
- Múltiples medios de implicación

Neuroeducación:
- Respeto a los tiempos de procesamiento cognitivo
- Activación de múltiples áreas cerebrales
- Aprendizaje significativo y emocional

Pedagogía diferenciada:
- Reconocimiento de la diversidad como valor
- Flexibilidad curricular sin perder calidad
- Enseñanza centrada en el estudiante

═══════════════════════════════════════════════════
ANEXO: RECURSOS PROFESIONALES
═══════════════════════════════════════════════════

Bibliografía especializada recomendada:
- Tomlinson, C.A. (2014). El aula diversificada
- CAST (2018). Pautas sobre el Diseño Universal para el Aprendizaje
- Vygotsky, L. (1978). Zona de Desarrollo Próximo
- Gardner, H. (1983). Inteligencias Múltiples

Instituciones de apoyo:
[Listar instituciones locales de apoyo psicopedagógico]

FORMATO REQUERIDO:
- NO usar asteriscos ni formato markdown
- Usar guiones (-) para listas
- Lenguaje profesional y empático
- Fundamentación pedagógica sólida
- Enfoque inclusivo y respetuoso`
        })
      });

      const data = await response.json();

      const newAdaptation: Adaptation = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        studentInfo,
        topic: currentTopic,
        content: data.content
      };

      const updatedSubjects = subjects.map(s =>
        s.id === subject.id
          ? { ...s, adaptations: [...s.adaptations, newAdaptation] }
          : s
      );

      setSubjects(updatedSubjects);
      saveData(updatedSubjects);
      toast.success('¡Plan de adaptación generado exitosamente!');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al generar la adaptación');
    }

    setLoading(false);
  };

  // CORREGIDO: genera el informe y lo exporta como Word (.docx)
  // Antes de exportar, verifica si hay logo; si no, ofrece subirlo ahora
  const generateReport = async (subject: Subject) => {
    // 1. Verificar logo; si no hay, ofrecer subirlo
    let logoData = getLogoData();
    if (!logoData) {
      const wantsToUpload = confirm(
        '📌 No hay logo institucional guardado.\n\n' +
        '¿Deseas subir el logo ahora para incluirlo en el informe?\n\n' +
        '(Acepta para seleccionar la imagen, Cancelar para continuar sin logo)'
      );
      if (wantsToUpload) {
        logoData = await new Promise<{ base64: string; mimeType: string } | null>((resolve) => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'image/*';
          input.onchange = async (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (!file) { resolve(null); return; }
            if (file.size > 2 * 1024 * 1024) {
              alert('El logo debe pesar menos de 2 MB');
              resolve(null);
              return;
            }
            try {
              await saveLogo(file);
              setHasLogo(true);
              resolve(getLogoData());
            } catch {
              alert('Error al guardar el logo');
              resolve(null);
            }
          };
          input.oncancel = () => resolve(null);
          input.click();
        });
      }
    }

    setLoading(true);

    try {
      // 2. Generar contenido con IA
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Actúa como un especialista en evaluación institucional y gestión académica con formación en pedagogía universitaria. Elabora un informe pedagógico riguroso, profesional y fundamentado que documente de manera exhaustiva el trabajo académico realizado durante el período lectivo.

DATOS INSTITUCIONALES Y ACADÉMICOS:
Asignatura: ${subject.name}
Nivel educativo: ${subject.grade}
Período académico: ${semester}
Fecha de elaboración: ${new Date().toLocaleDateString()}

INDICADORES CUANTITATIVOS:
- Planes de clase desarrollados: ${subject.lessons.length}
- Instrumentos de evaluación aplicados: ${subject.evaluations.length}
- Registros de calificaciones: ${subject.grades.length}
- Planes de adaptación curricular: ${subject.adaptations.length}

═══════════════════════════════════════════════════════════════
INFORME PEDAGÓGICO INSTITUCIONAL
PERÍODO ACADÉMICO ${semester}
═══════════════════════════════════════════════════════════════

I. IDENTIFICACIÓN Y CONTEXTUALIZACIÓN

Institución Educativa: [Nombre de la institución]
Asignatura: ${subject.name}
Nivel educativo: ${subject.grade}
Período académico: ${semester}
Docente responsable: [Nombre del docente]
Fecha de elaboración: ${new Date().toLocaleDateString()}
Número total de estudiantes: [Especificar]

II. RESUMEN EJECUTIVO

[Elabora un resumen ejecutivo de 200-250 palabras que sintetice:
- Principales logros académicos del período
- Metodologías implementadas y su efectividad
- Resultados cuantitativos y cualitativos obtenidos
- Desafíos enfrentados y estrategias de superación
- Proyecciones para el siguiente período]

III. FUNDAMENTACIÓN PEDAGÓGICA Y CURRICULAR

A. Marco curricular
Este informe se enmarca en los lineamientos curriculares nacionales para ${subject.name}, atendiendo a los estándares de competencias básicas y los derechos básicos de aprendizaje (DBA) establecidos para el nivel de ${subject.grade}.

B. Enfoque pedagógico adoptado
Se implementó un modelo pedagógico basado en:
- Constructivismo social y aprendizaje significativo
- Enseñanza para la comprensión
- Desarrollo de competencias del siglo XXI
- Diferenciación e inclusión educativa
- Integración de tecnologías de la información

C. Competencias desarrolladas
Durante el período se trabajaron las siguientes competencias:
- Competencias disciplinares específicas de ${subject.name}
- Competencias transversales: pensamiento crítico, resolución de problemas, comunicación efectiva, colaboración
- Competencias socioemocionales: autorregulación, empatía, trabajo en equipo

IV. DESARROLLO CURRICULAR Y METODOLÓGICO

A. Planificación académica ejecutada

Total de planes de clase desarrollados: ${subject.lessons.length}

Temas y contenidos abordados:
${subject.lessons.map((lesson, i) => `
${i + 1}. Fecha: ${lesson.date}
   Temas desarrollados: ${lesson.topics}
   Enfoque metodológico: [Inferir del contenido - aprendizaje basado en problemas, método socrático, aprendizaje colaborativo, etc.]
   Recursos pedagógicos utilizados: [Materiales didácticos, tecnologías, bibliografía]
`).join('\n')}

B. Metodologías y estrategias didácticas implementadas

Estrategias de enseñanza:
- Clase magistral dialogada con participación activa
- Aprendizaje basado en problemas y casos
- Trabajo colaborativo en grupos heterogéneos
- Aprendizaje por proyectos integradores
- Uso de tecnologías educativas (plataformas, simuladores, recursos digitales)
- Evaluación formativa continua con retroalimentación

Innovaciones pedagógicas:
[Describir 2-3 estrategias innovadoras implementadas que mejoraron el aprendizaje]

C. Recursos y materiales didácticos

Bibliografía y fuentes académicas utilizadas:
- Textos principales de consulta
- Material complementario y lecturas especializadas
- Recursos digitales y multimedia
- Material manipulativo y experimental (si aplica)

Tecnologías integradas al proceso:
- Plataformas educativas virtuales
- Software especializado
- Recursos audiovisuales
- Simuladores y laboratorios virtuales

V. EVALUACIÓN DEL APRENDIZAJE

A. Instrumentos de evaluación aplicados

Total de evaluaciones formales: ${subject.evaluations.length}

Detalle de instrumentos evaluativos:
${subject.evaluations.map((evaluation, i) => `
${i + 1}. Fecha de aplicación: ${evaluation.date}
   Tema evaluado: ${evaluation.topic}
   Tipo de instrumento: Evaluación mixta (selección múltiple, desarrollo, análisis)
   Competencias evaluadas: Conocimiento conceptual, aplicación práctica, pensamiento crítico
   Propósito: Evaluación sumativa con componente formativo
`).join('\n')}

B. Análisis de resultados académicos

${subject.grades.length > 0 ? `
Estadísticas de rendimiento académico:
- Total de calificaciones registradas: ${subject.grades.length}
- Promedio general del curso: ${(subject.grades.reduce((sum, g) => sum + g.grade, 0) / subject.grades.length).toFixed(2)}/100
- Calificación más alta: ${Math.max(...subject.grades.map(g => g.grade))}/100
- Calificación más baja: ${Math.min(...subject.grades.map(g => g.grade))}/100

Distribución por niveles de desempeño:
- Excelente (90-100): ${subject.grades.filter(g => g.grade >= 90).length} estudiantes (${((subject.grades.filter(g => g.grade >= 90).length / subject.grades.length) * 100).toFixed(1)}%)
- Sobresaliente (80-89): ${subject.grades.filter(g => g.grade >= 80 && g.grade < 90).length} estudiantes (${((subject.grades.filter(g => g.grade >= 80 && g.grade < 90).length / subject.grades.length) * 100).toFixed(1)}%)
- Aceptable (70-79): ${subject.grades.filter(g => g.grade >= 70 && g.grade < 80).length} estudiantes (${((subject.grades.filter(g => g.grade >= 70 && g.grade < 80).length / subject.grades.length) * 100).toFixed(1)}%)
- Básico (60-69): ${subject.grades.filter(g => g.grade >= 60 && g.grade < 70).length} estudiantes (${((subject.grades.filter(g => g.grade >= 60 && g.grade < 70).length / subject.grades.length) * 100).toFixed(1)}%)
- Insuficiente (0-59): ${subject.grades.filter(g => g.grade < 60).length} estudiantes (${((subject.grades.filter(g => g.grade < 60).length / subject.grades.length) * 100).toFixed(1)}%)
` : 'No se registraron calificaciones durante este período.'}

C. Análisis cualitativo del aprendizaje

Fortalezas identificadas:
- [Área de conocimiento o competencia donde los estudiantes mostraron mejor desempeño]
- [Habilidades que se desarrollaron exitosamente]
- [Actitudes positivas hacia el aprendizaje observadas]

Áreas de mejora detectadas:
- [Conceptos o habilidades que requieren refuerzo]
- [Dificultades de aprendizaje comunes identificadas]
- [Competencias que necesitan mayor desarrollo]

VI. ATENCIÓN A LA DIVERSIDAD E INCLUSIÓN

A. Adaptaciones curriculares implementadas

Total de planes de adaptación curricular: ${subject.adaptations.length}

${subject.adaptations.length > 0 ? `
Casos atendidos individualmente:
${subject.adaptations.map((adaptation, i) => `
${i + 1}. Fecha de implementación: ${adaptation.date}
   Tema curricular: ${adaptation.topic}
   Perfil del estudiante: ${adaptation.studentInfo}
   Tipo de adaptación: Individualizada con ajustes metodológicos y evaluativos
   Fundamentación: Diseño Universal para el Aprendizaje (DUA) y diferenciación curricular
   Resultados observados: [Progreso del estudiante, efectividad de las estrategias]
`).join('\n')}

Estrategias de inclusión educativa:
- Diferenciación por contenido, proceso y producto
- Uso de múltiples formatos de representación
- Tiempos flexibles y apoyos individualizados
- Evaluación diferenciada con criterios ajustados
- Trabajo colaborativo con tutoría entre pares
` : 'No se implementaron planes de adaptación curricular individualizados durante este período.'}

B. Principios de equidad aplicados

- Reconocimiento y valoración de la diversidad como riqueza
- Ajustes razonables para garantizar acceso al currículo
- Altas expectativas para todos los estudiantes
- Retroalimentación personalizada y constructiva
- Creación de ambientes seguros y acogedores

VII. LOGROS Y RESULTADOS SIGNIFICATIVOS

A. Logros académicos destacados

- [Logro 1: Meta curricular alcanzada o superada]
- [Logro 2: Desarrollo de competencias específicas]
- [Logro 3: Proyectos o productos académicos de calidad]
- [Logro 4: Participación en actividades complementarias]

B. Desarrollo de competencias transversales

- Pensamiento crítico y resolución de problemas: [Evidencias observadas]
- Comunicación efectiva oral y escrita: [Avances identificados]
- Colaboración y trabajo en equipo: [Dinámicas exitosas]
- Creatividad e innovación: [Proyectos destacados]
- Competencias digitales: [Uso de tecnologías]

C. Formación en valores y ciudadanía

- Responsabilidad académica y compromiso
- Respeto por la diversidad y convivencia pacífica
- Pensamiento crítico frente a problemáticas sociales
- Participación democrática y trabajo colaborativo

VIII. DESAFÍOS ENFRENTADOS Y ESTRATEGIAS DE SUPERACIÓN

A. Dificultades identificadas

Desafío 1: [Describir obstáculo académico, metodológico o contextual]
Estrategia implementada: [Acciones concretas tomadas]
Resultados obtenidos: [Evaluación de la efectividad]

Desafío 2: [Describir segundo desafío]
Estrategia implementada: [Solución aplicada]
Resultados obtenidos: [Impacto de la intervención]

Desafío 3: [Describir tercer desafío]
Estrategia implementada: [Medidas correctivas]
Resultados obtenidos: [Mejoras logradas]

B. Lecciones aprendidas

[Reflexiones pedagógicas sobre:
- Qué funcionó bien y por qué
- Qué podría mejorarse
- Ajustes necesarios para futuros períodos
- Innovaciones a mantener o profundizar]

IX. PROYECCIONES Y RECOMENDACIONES

A. Objetivos para el próximo período

Objetivos académicos:
- [Meta 1 específica y medible]
- [Meta 2 de desarrollo de competencias]
- [Meta 3 de innovación pedagógica]

B. Acciones de mejora propuestas

En el ámbito metodológico:
- [Estrategia pedagógica a implementar]
- [Recurso didáctico a incorporar]
- [Innovación tecnológica a integrar]

En el ámbito evaluativo:
- [Instrumento de evaluación a diversificar]
- [Criterio de valoración a ajustar]
- [Retroalimentación a fortalecer]

En el ámbito de inclusión:
- [Estrategia de diferenciación a ampliar]
- [Apoyo individualizado a profundizar]
- [Recurso adaptado a desarrollar]

C. Necesidades identificadas

Formación docente:
- [Área de capacitación profesional requerida]

Recursos institucionales:
- [Material didáctico necesario]
- [Infraestructura o tecnología requerida]

Apoyo interdisciplinario:
- [Colaboración con otros profesionales]

X. CONCLUSIONES

[Elaborar conclusiones finales de 150-200 palabras que:
- Valoren globalmente el trabajo realizado
- Destaquen los principales logros del período
- Reconozcan los desafíos enfrentados
- Reafirmen el compromiso con la calidad educativa
- Proyecten optimismo fundamentado hacia el futuro]

═══════════════════════════════════════════════════════════════
ANEXO I: EVIDENCIAS DOCUMENTALES
═══════════════════════════════════════════════════════════════

REGISTRO DE PLANES DE CLASE (${subject.lessons.length} documentos):
${subject.lessons.map((lesson, i) => `${i + 1}. ${lesson.date} - ${lesson.topics}`).join('\n')}

INSTRUMENTOS DE EVALUACIÓN APLICADOS (${subject.evaluations.length} documentos):
${subject.evaluations.map((evaluation, i) => `${i + 1}. ${evaluation.date} - ${evaluation.topic}`).join('\n')}

PLANES DE ADAPTACIÓN CURRICULAR (${subject.adaptations.length} documentos):
${subject.adaptations.map((adaptation, i) => `${i + 1}. ${adaptation.date} - ${adaptation.topic} - Estudiante con: ${adaptation.studentInfo}`).join('\n')}

REGISTRO DE CALIFICACIONES (${subject.grades.length} registros):
${subject.grades.map((grade, i) => `${i + 1}. ${grade.studentName} - ${grade.activity}: ${grade.grade}/100 (${grade.date})`).join('\n')}

═══════════════════════════════════════════════════════════════
ANEXO II: FUNDAMENTACIÓN TEÓRICA Y BIBLIOGRAFÍA
═══════════════════════════════════════════════════════════════

Marco teórico pedagógico:

- Ausubel, D.P. (2000). Adquisición y retención del conocimiento: Una perspectiva cognitiva.
- Perkins, D. (1999). La escuela inteligente: Del adiestramiento de la memoria a la educación de la mente.
- Tomlinson, C.A. (2014). El aula diversificada: Dar respuesta a las necesidades de todos los estudiantes.
- Wiggins, G. y McTighe, J. (2005). Understanding by Design (Enseñanza para la comprensión).
- CAST (2018). Universal Design for Learning Guidelines version 2.2.
- Ministerio de Educación Nacional. Estándares Básicos de Competencias y Derechos Básicos de Aprendizaje.

═══════════════════════════════════════════════════════════════

Firma del docente: _________________________
Nombre: [Docente responsable]
Fecha: ${new Date().toLocaleDateString()}

Vo.Bo. Coordinación Académica: _________________________
Fecha: _________________________

═══════════════════════════════════════════════════════════════
Documento generado mediante Asistente Docente IA
Sistema de apoyo a la gestión pedagógica y académica
═══════════════════════════════════════════════════════════════

FORMATO REQUERIDO:
- NO usar asteriscos ni formato markdown
- Usar guiones (-) para listas
- Lenguaje académico profesional y formal
- Fundamentación pedagógica rigurosa
- Evidencias documentadas
- Análisis cuantitativo y cualitativo balanceado`
        })
      });

      const data = await response.json();

      // 3. Exportar como Word (.docx) en lugar de .txt
      await exportReportToWord({
        subjectName: subject.name,
        grade: subject.grade,
        semester,
        content: data.content,
        logoBase64: logoData?.base64,
        logoMimeType: logoData?.mimeType,
      });

      toast.success('✅ Informe pedagógico exportado como Word (.docx)');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al generar informe');
    }

    setLoading(false);
  };

  // Funciones para edición
  const startEditingLesson = (lesson: Lesson) => {
    setEditingLessonId(lesson.id);
    setEditingContent(lesson.content);
  };

  const saveEditedLesson = (subjectId: number, lessonId: number) => {
    const updatedSubjects = subjects.map(s =>
      s.id === subjectId
        ? {
          ...s,
          lessons: s.lessons.map(l =>
            l.id === lessonId ? { ...l, content: editingContent } : l
          )
        }
        : s
    );

    setSubjects(updatedSubjects);
    saveData(updatedSubjects);
    setEditingLessonId(null);
    setEditingContent('');
    toast.success('✅ Cambios guardados');
  };

  const cancelEditing = () => {
    setEditingLessonId(null);
    setEditingEvaluationId(null);
    setEditingContent('');
  };

  const startEditingEvaluation = (evaluation: Evaluation) => {
    setEditingEvaluationId(evaluation.id);
    setEditingContent(evaluation.content);
  };

  const saveEditedEvaluation = (subjectId: number, evaluationId: number) => {
    const updatedSubjects = subjects.map(s =>
      s.id === subjectId
        ? {
          ...s,
          evaluations: s.evaluations.map(e =>
            e.id === evaluationId ? { ...e, content: editingContent } : e
          )
        }
        : s
    );

    setSubjects(updatedSubjects);
    saveData(updatedSubjects);
    setEditingEvaluationId(null);
    setEditingContent('');
    toast.success('✅ Cambios guardados');
  };

  const deleteLesson = (subjectId: number, lessonId: number) => {
    if (confirm('¿Eliminar este plan de clase?')) {
      const updatedSubjects = subjects.map(s =>
        s.id === subjectId
          ? { ...s, lessons: s.lessons.filter(l => l.id !== lessonId) }
          : s
      );
      setSubjects(updatedSubjects);
      saveData(updatedSubjects);
    }
  };

  const deleteEvaluation = (subjectId: number, evalId: number) => {
    if (confirm('¿Eliminar esta evaluación?')) {
      const updatedSubjects = subjects.map(s =>
        s.id === subjectId
          ? { ...s, evaluations: s.evaluations.filter(e => e.id !== evalId) }
          : s
      );
      setSubjects(updatedSubjects);
      saveData(updatedSubjects);
    }
  };

  const deleteGrade = (subjectId: number, gradeId: number) => {
    if (confirm('¿Eliminar esta nota?')) {
      const updatedSubjects = subjects.map(s =>
        s.id === subjectId
          ? { ...s, grades: s.grades.filter(g => g.id !== gradeId) }
          : s
      );
      setSubjects(updatedSubjects);
      saveData(updatedSubjects);
    }
  };

  const deleteAdaptation = (subjectId: number, adaptId: number) => {
    if (confirm('¿Eliminar esta adaptación?')) {
      const updatedSubjects = subjects.map(s =>
        s.id === subjectId
          ? { ...s, adaptations: s.adaptations.filter(a => a.id !== adaptId) }
          : s
      );
      setSubjects(updatedSubjects);
      saveData(updatedSubjects);
    }
  };

  // CORREGIDO: el handler del logo ahora está conectado al input con ref
  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('El logo debe pesar menos de 2MB');
        return;
      }
      try {
        await saveLogo(file);
        setHasLogo(true);
        toast.success('✅ Logo institucional guardado exitosamente');
      } catch (error) {
        toast.error('Error al guardar el logo');
      }
      // Resetear para permitir subir el mismo archivo de nuevo
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-500" suppressHydrationWarning>
      {/* Loading overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl"
            >
              <div className="flex flex-col items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-indigo-200 dark:border-indigo-900 rounded-full" />
                  <div className="absolute top-0 left-0 w-16 h-16 border-4 border-indigo-600 dark:border-indigo-400 rounded-full border-t-transparent animate-spin" />
                </div>
                <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                  Generando con IA...
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg shadow-lg sticky top-0 z-40"
      >
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex items-center gap-3"
            >
              <div className="p-2 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Asistente Docente IA
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Plataforma inteligente para docentes
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex items-center gap-3 flex-wrap"
            >
              {/* CORREGIDO: Botón de logo ahora está dentro del header y es visible */}
              <div className="relative">
                <input
                  ref={logoInputRef}
                  type="file"
                  id="logo-upload"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <label
                  htmlFor="logo-upload"
                  title={hasLogo ? 'Logo cargado — clic para cambiar' : 'Subir logo institucional'}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 cursor-pointer font-semibold text-sm transition-all select-none ${
                    hasLogo
                      ? 'border-green-400 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30'
                      : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  {hasLogo ? (
                    <>
                      <ImageIcon className="w-4 h-4" />
                      <span>Logo ✓</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Subir Logo</span>
                    </>
                  )}
                </label>
              </div>

              <button
                onClick={toggleTheme}
                className="p-3 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200"
              >
                {theme === 'light' ? (
                  <Moon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                ) : (
                  <Sun className="w-5 h-5 text-yellow-500" />
                )}
              </button>

              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="px-4 py-2.5 border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all"
              >
                <option value="2024-1">2024-1</option>
                <option value="2024-2">2024-2</option>
                <option value="2025-1">2025-1</option>
                <option value="2025-2">2025-2</option>
              </select>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={addSubject}
                className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 py-2.5 rounded-xl shadow-lg hover:shadow-xl transition-all font-semibold"
              >
                <Plus className="w-5 h-5" />
                Nueva Asignatura
              </motion.button>
            </motion.div>
          </div>
        </div>
      </motion.header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Estadísticas */}
        {subjects.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              Estadísticas del Semestre
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard
                title="Total de Clases"
                value={totalLessons}
                icon={Calendar}
                color="blue"
                delay={0}
              />
              <StatsCard
                title="Evaluaciones"
                value={totalEvaluations}
                icon={ClipboardCheck}
                color="green"
                delay={0.1}
              />
              <StatsCard
                title="Notas Registradas"
                value={totalGrades}
                icon={Award}
                color="purple"
                delay={0.2}
              />
              <StatsCard
                title="Adaptaciones"
                value={totalAdaptations}
                icon={Target}
                color="orange"
                delay={0.3}
              />
            </div>
          </motion.div>
        )}

        {/* Asignaturas */}
        {subjects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <div className="mb-6">
              <div className="inline-flex p-6 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-full">
                <BookOpen className="w-16 h-16 text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
              ¡Comienza tu semestre!
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
              Añade tu primera asignatura para empezar a usar el asistente
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={addSubject}
              className="inline-flex items-center gap-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all text-lg font-semibold"
            >
              <Plus className="w-6 h-6" />
              Añadir Asignatura
            </motion.button>
          </motion.div>
        ) : (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              Mis Asignaturas
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {subjects.map((subject, index) => (
                <SubjectCardEnhanced
                  key={subject.id}
                  subject={subject}
                  index={index}
                  onGenerateLessonPlan={generateLessonPlan}
                  onGenerateEvaluation={generateEvaluation}
                  onAddGrades={addGrades}
                  onGenerateAdaptation={generateAdaptation}
                  onGenerateReport={generateReport}
                  onViewLessons={(s) => {
                    setSelectedSubject(s);
                    setShowLessonsModal(true);
                  }}
                  onViewEvaluations={(s) => {
                    setSelectedSubject(s);
                    setShowEvaluationsModal(true);
                  }}
                  onViewGrades={(s) => {
                    setSelectedSubject(s);
                    setShowGradesModal(true);
                  }}
                  onViewAdaptations={(s) => {
                    setSelectedSubject(s);
                    setShowAdaptationsModal(true);
                  }}
                  onDelete={deleteSubject}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Modal de Planes de Clase */}
      <Modal
        isOpen={showLessonsModal}
        onClose={() => {
          setShowLessonsModal(false);
          cancelEditing();
        }}
        title={`Planes de Clase - ${selectedSubject?.name}`}
      >
        {selectedSubject?.lessons.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No hay planes de clase todavía</p>
          </div>
        ) : (
          <div className="space-y-6">
            {selectedSubject?.lessons.map((lesson, index) => (
              <motion.div
                key={lesson.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="group relative"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl opacity-0 group-hover:opacity-20 blur transition duration-500" />

                <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                  <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-white">
                          Plan #{selectedSubject.lessons.length - index}
                        </h3>
                        <p className="text-sm text-blue-100 mt-1">📅 {lesson.date}</p>
                        <p className="text-sm text-white font-semibold mt-1 bg-white/20 inline-block px-3 py-1 rounded-full">
                          📚 {lesson.topics}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        {editingLessonId === lesson.id ? (
                          <>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => saveEditedLesson(selectedSubject.id, lesson.id)}
                              className="p-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition"
                              title="Guardar cambios"
                            >
                              <Save className="w-5 h-5" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={cancelEditing}
                              className="p-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition"
                              title="Cancelar"
                            >
                              <XIcon className="w-5 h-5" />
                            </motion.button>
                          </>
                        ) : (
                          <>
                            <motion.button
                              whileHover={{ scale: 1.1, rotate: 5 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => startEditingLesson(lesson)}
                              className="p-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition"
                              title="Editar"
                            >
                              <Edit2 className="w-5 h-5" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => exportLessonToPDF(lesson, selectedSubject.name, selectedSubject.grade)}
                              className="p-2 bg-red-500/80 hover:bg-red-600 text-white rounded-lg transition"
                              title="Exportar a PDF"
                            >
                              <FileDown className="w-5 h-5" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => exportLessonToWord(lesson, selectedSubject.name, selectedSubject.grade)}
                              className="p-2 bg-blue-500/80 hover:bg-blue-600 text-white rounded-lg transition"
                              title="Exportar a Word"
                            >
                              <FileText className="w-5 h-5" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1, rotate: 5 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => deleteLesson(selectedSubject.id, lesson.id)}
                              className="p-2 bg-red-500/80 hover:bg-red-600 text-white rounded-lg transition"
                              title="Eliminar"
                            >
                              <Trash2 className="w-5 h-5" />
                            </motion.button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {editingLessonId === lesson.id ? (
                    <div className="p-6">
                      <textarea
                        value={editingContent}
                        onChange={(e) => setEditingContent(e.target.value)}
                        className="w-full h-96 p-4 border-2 border-indigo-300 dark:border-indigo-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-xl focus:ring-4 focus:ring-indigo-500/50 focus:border-indigo-500 resize-none font-mono text-sm transition-all"
                        placeholder="Edita el contenido aquí..."
                      />
                      <div className="mt-3 flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-400">
                        <Sparkles className="w-4 h-4" />
                        <span>Puedes editar libremente el texto antes de exportar</span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800">
                      <div className="prose prose-sm max-w-none text-gray-800 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                        {formatForDisplay(lesson.content)}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </Modal>

      {/* Modal de Evaluaciones */}
      <Modal
        isOpen={showEvaluationsModal}
        onClose={() => {
          setShowEvaluationsModal(false);
          cancelEditing();
        }}
        title={`Evaluaciones - ${selectedSubject?.name}`}
      >
        {selectedSubject?.evaluations.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardCheck className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No hay evaluaciones todavía</p>
          </div>
        ) : (
          <div className="space-y-6">
            {selectedSubject?.evaluations.map((evaluation, index) => (
              <motion.div
                key={evaluation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="group relative"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl opacity-0 group-hover:opacity-20 blur transition duration-500" />

                <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-white">
                          Evaluación #{selectedSubject.evaluations.length - index}
                        </h3>
                        <p className="text-sm text-green-100 mt-1">📅 {evaluation.date}</p>
                        <p className="text-sm text-white font-semibold mt-1 bg-white/20 inline-block px-3 py-1 rounded-full">
                          📝 {evaluation.topic}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        {editingEvaluationId === evaluation.id ? (
                          <>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => saveEditedEvaluation(selectedSubject.id, evaluation.id)}
                              className="p-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition"
                            >
                              <Save className="w-5 h-5" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={cancelEditing}
                              className="p-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition"
                            >
                              <XIcon className="w-5 h-5" />
                            </motion.button>
                          </>
                        ) : (
                          <>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => startEditingEvaluation(evaluation)}
                              className="p-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition"
                            >
                              <Edit2 className="w-5 h-5" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => exportEvaluationToPDF(evaluation, selectedSubject.name, selectedSubject.grade)}
                              className="p-2 bg-red-500/80 hover:bg-red-600 text-white rounded-lg transition"
                            >
                              <FileDown className="w-5 h-5" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => exportEvaluationToWord(evaluation, selectedSubject.name, selectedSubject.grade)}
                              className="p-2 bg-blue-500/80 hover:bg-blue-600 text-white rounded-lg transition"
                            >
                              <FileText className="w-5 h-5" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => deleteEvaluation(selectedSubject.id, evaluation.id)}
                              className="p-2 bg-red-500/80 hover:bg-red-600 text-white rounded-lg transition"
                            >
                              <Trash2 className="w-5 h-5" />
                            </motion.button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {editingEvaluationId === evaluation.id ? (
                    <div className="p-6">
                      <textarea
                        value={editingContent}
                        onChange={(e) => setEditingContent(e.target.value)}
                        className="w-full h-96 p-4 border-2 border-green-300 dark:border-green-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-xl focus:ring-4 focus:ring-green-500/50 focus:border-green-500 resize-none font-mono text-sm transition-all"
                        placeholder="Edita el contenido aquí..."
                      />
                      <div className="mt-3 flex items-center gap-2 text-xs text-green-600 dark:text-green-400">
                        <Sparkles className="w-4 h-4" />
                        <span>Puedes editar libremente el texto antes de exportar</span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-gray-900 dark:to-gray-800">
                      <div className="prose prose-sm max-w-none text-gray-800 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                        {formatForDisplay(evaluation.content)}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </Modal>

      {/* Modal de Notas */}
      <Modal
        isOpen={showGradesModal}
        onClose={() => setShowGradesModal(false)}
        title={`Notas Registradas - ${selectedSubject?.name}`}
      >
        {selectedSubject?.grades.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No hay notas registradas todavía</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gradient-to-r from-purple-500 to-pink-500">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white">Estudiante</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white">Actividad</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white">Nota</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white">Fecha</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white"></th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {selectedSubject?.grades.map((grade, index) => (
                    <motion.tr
                      key={grade.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">
                        {grade.studentName}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                        {grade.activity}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full font-bold ${grade.grade >= 70
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : grade.grade >= 60
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                              : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                          }`}>
                          {grade.grade}/100
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {grade.date}
                      </td>
                      <td className="px-6 py-4">
                        <motion.button
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => deleteGrade(selectedSubject.id, grade.id)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Promedio */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl shadow-lg"
            >
              <div className="flex items-center justify-between text-white">
                <span className="text-lg font-semibold">Promedio General:</span>
                <span className="text-3xl font-bold">
                  {selectedSubject ? (
                    (selectedSubject.grades.reduce((sum, g) => sum + g.grade, 0) / selectedSubject.grades.length).toFixed(2)
                  ) : 0}/100
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </Modal>

      {/* Modal de Adaptaciones */}
      <Modal
        isOpen={showAdaptationsModal}
        onClose={() => setShowAdaptationsModal(false)}
        title={`Adaptaciones Curriculares - ${selectedSubject?.name}`}
      >
        {selectedSubject?.adaptations.length === 0 ? (
          <div className="text-center py-12">
            <Settings className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No hay adaptaciones curriculares todavía</p>
          </div>
        ) : (
          <div className="space-y-6">
            {selectedSubject?.adaptations.map((adaptation, index) => (
              <motion.div
                key={adaptation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="group relative"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-600 to-red-600 rounded-2xl opacity-0 group-hover:opacity-20 blur transition duration-500" />

                <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                  <div className="bg-gradient-to-r from-orange-500 to-red-500 p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-white">
                          Adaptación #{selectedSubject.adaptations.length - index}
                        </h3>
                        <p className="text-sm text-orange-100 mt-1">📅 {adaptation.date}</p>
                        <p className="text-sm text-white font-semibold mt-1 bg-white/20 inline-block px-3 py-1 rounded-full">
                          📖 {adaptation.topic}
                        </p>
                        <div className="mt-2 p-3 bg-yellow-400/20 rounded-lg border-l-4 border-yellow-400">
                          <p className="text-sm text-white">
                            <span className="font-bold">👤 Necesidades:</span> {adaptation.studentInfo}
                          </p>
                        </div>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => deleteAdaptation(selectedSubject.id, adaptation.id)}
                        className="p-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition ml-4"
                      >
                        <Trash2 className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-orange-50 to-red-50 dark:from-gray-900 dark:to-gray-800">
                    <div className="prose prose-sm max-w-none text-gray-800 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                      {formatForDisplay(adaptation.content)}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}