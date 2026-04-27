'use client';

import { useState, useEffect } from 'react';
import { BookOpen, Plus, Sparkles, Calendar, ClipboardCheck, Users, Settings, Download, Eye, Trash2 } from 'lucide-react';
import Modal from '@/components/Modal';
import { exportLessonToPDF, exportLessonToWord, exportEvaluationToPDF, exportEvaluationToWord } from '@/lib/exportUtils';
import { FileDown, FileText } from 'lucide-react';
import { formatForDisplay } from '@/lib/textUtils';
import { Edit2, Save, X as XIcon } from 'lucide-react';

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
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [semester, setSemester] = useState('2025-1');
    const [loading, setLoading] = useState(false);

    // Estados para edición
    const [editingLessonId, setEditingLessonId] = useState<number | null>(null);
    const [editingEvaluationId, setEditingEvaluationId] = useState<number | null>(null);
    const [editingContent, setEditingContent] = useState('');

    // Estados para modales
    const [showLessonsModal, setShowLessonsModal] = useState(false);
    const [showEvaluationsModal, setShowEvaluationsModal] = useState(false);
    const [showGradesModal, setShowGradesModal] = useState(false);
    const [showAdaptationsModal, setShowAdaptationsModal] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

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

        setLoading(true);

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: `Actúa como un experto pedagogo, especialista en didáctica, planificación curricular y diseño de experiencias de aprendizaje.

Tu tarea es crear un PLAN DE CLASE SEMANAL extremadamente completo, claro, pedagógico y profesional.

El documento debe poder ser utilizado directamente por un docente en el aula y debe reflejar buenas prácticas educativas modernas.

DATOS DEL CONTEXTO EDUCATIVO:

Asignatura: ${subject.name}
Grado/Nivel educativo: ${subject.grade}
Temas a desarrollar durante la semana: ${topics}

El plan debe promover:
- aprendizaje significativo
- pensamiento crítico
- participación activa
- aprendizaje colaborativo
- aplicación práctica del conocimiento

ESTRUCTURA OBLIGATORIA DEL DOCUMENTO

1. CONTEXTUALIZACIÓN PEDAGÓGICA

Explica brevemente la importancia del tema dentro del currículo académico y su relevancia para el desarrollo intelectual de los estudiantes.

Describe por qué este contenido es importante para su formación académica.

2. OBJETIVOS DE APRENDIZAJE

Define al menos 5 objetivos claros y medibles relacionados con:

- comprensión conceptual
- desarrollo de habilidades cognitivas
- aplicación del conocimiento
- pensamiento crítico
- resolución de problemas

3. COMPETENCIAS A DESARROLLAR

Describe las competencias que se fortalecerán durante la semana, por ejemplo:

- competencia cognitiva
- competencia analítica
- competencia comunicativa
- competencia investigativa
- competencia práctica

4. METODOLOGÍA PEDAGÓGICA

Explica la metodología utilizada por el docente.

Puede incluir estrategias como:

- aprendizaje basado en problemas
- aprendizaje colaborativo
- aprendizaje activo
- discusión guiada
- estudio de casos
- resolución de ejercicios

5. PLAN DE CLASE DETALLADO POR DÍA

LUNES – INTRODUCCIÓN AL TEMA

Duración estimada de la clase.

Actividad inicial:
Actividad motivadora para activar conocimientos previos.

Desarrollo de la clase:
Explicación clara del contenido que se trabajará.

Actividad principal:
Actividad guiada para que los estudiantes participen activamente.

Cierre de la clase:
Breve reflexión o conclusión sobre lo aprendido.

Evaluación formativa:
Cómo el docente verificará la comprensión del tema.

Recursos didácticos utilizados.

---

MARTES – PROFUNDIZACIÓN DEL CONTENIDO

Actividad inicial de repaso.

Explicación más profunda del contenido.

Actividad práctica guiada.

Discusión o análisis de ejemplos.

Evaluación rápida del aprendizaje.

Recursos utilizados.

---

MIÉRCOLES – APLICACIÓN DEL CONOCIMIENTO

Actividad inicial breve.

Actividad práctica o resolución de problemas.

Trabajo individual o grupal.

Discusión de resultados.

Evaluación de comprensión.

---

JUEVES – ANÁLISIS Y PENSAMIENTO CRÍTICO

Actividad de reflexión inicial.

Análisis de situaciones o problemas relacionados con el tema.

Debate o discusión en grupo.

Conclusiones colectivas.

Evaluación formativa.

---

VIERNES – INTEGRACIÓN Y CONSOLIDACIÓN DEL APRENDIZAJE

Actividad de repaso general.

Actividad integradora donde los estudiantes utilicen lo aprendido durante la semana.

Conclusión del proceso de aprendizaje.

Evaluación de cierre.

6. ESTRATEGIAS DE INCLUSIÓN EDUCATIVA

Describe cómo adaptar las actividades para estudiantes con diferentes ritmos de aprendizaje.

7. RECURSOS DIDÁCTICOS GENERALES

Lista de materiales y herramientas pedagógicas necesarias para desarrollar la clase.

8. EVALUACIÓN DEL APRENDIZAJE

Describe los criterios que el docente utilizará para evaluar a los estudiantes durante la semana.

9. ACTIVIDADES DE REFUERZO

Propón actividades adicionales para estudiantes que necesiten reforzar el aprendizaje.

10. ACTIVIDADES DE PROFUNDIZACIÓN

Propón actividades para estudiantes que avancen más rápido o deseen profundizar en el tema.

11. TAREA PARA CASA

Actividad que permita reforzar el aprendizaje de la semana.

IMPORTANTE:

El documento debe ser claro, bien estructurado, pedagógico y útil para docentes.

No utilices markdown ni símbolos especiales.

Utiliza redacción profesional, clara y detallada.

Explica las actividades con suficiente profundidad para que puedan aplicarse en el aula.
El documento debe tener 10000 palabras.`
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
            alert('¡Plan de clase generado exitosamente!');
        } catch (error) {
            console.error('Error:', error);
            alert('Error al generar el plan de clase');
        }

        setLoading(false);
    };

    const generateEvaluation = async (subject: Subject) => {
        const topic = prompt('¿Sobre qué tema es la evaluación?');
        if (!topic) return;

        setLoading(true);

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: `Actúa como un experto en evaluación educativa y diseño de instrumentos pedagógicos.

Crea una evaluación académica rigurosa, clara y pedagógicamente bien diseñada para:

Asignatura: ${subject.name}
Grado: ${subject.grade}
Tema evaluado: ${topic}

La evaluación debe medir comprensión, análisis, aplicación y pensamiento crítico.

ESTRUCTURA OBLIGATORIA:

INSTRUCCIONES GENERALES:
Explica claramente cómo deben responder los estudiantes y cuánto vale cada sección.

SECCIÓN 1: PREGUNTAS DE SELECCIÓN MÚLTIPLE (8 preguntas)

Formato exacto:

1. [Pregunta clara y contextualizada]
A. [opción]
B. [opción correcta]
C. [opción]
D. [opción]

Las preguntas deben evaluar comprensión conceptual.

SECCIÓN 2: PREGUNTAS DE DESARROLLO CORTO (5 preguntas)

Cada pregunta debe requerir una respuesta de 4-6 líneas.

SECCIÓN 3: ANÁLISIS Y APLICACIÓN (3 preguntas)

Situaciones o problemas que requieran aplicar el conocimiento.

SECCIÓN 4: PREGUNTA DE PENSAMIENTO CRÍTICO

Una pregunta abierta que invite a reflexionar o argumentar.

SECCIÓN 5: RÚBRICA DE CALIFICACIÓN

Explica cómo se calificará cada sección.

SECCIÓN 6: RESPUESTAS CORRECTAS

Lista las respuestas correctas de selección múltiple.

IMPORTANTE:
- Redacta preguntas claras
- Usa lenguaje académico
- Evita ambigüedades
- La evaluación debe ser completa y rigurosa`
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
            alert('¡Evaluación generada!');
        } catch (error) {
            console.error('Error:', error);
            alert('Error al generar la evaluación');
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
            alert('Nota registrada');
        }
    };

    const generateAdaptation = async (subject: Subject) => {
        const studentInfo = prompt('Describe las necesidades del estudiante:');
        const currentTopic = prompt('¿Qué tema está viendo la clase?');

        if (!studentInfo || !currentTopic) return;

        setLoading(true);

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: `Actúa como un especialista en educación inclusiva y adaptaciones curriculares.

Diseña un plan de adaptación curricular detallado para:

Asignatura: ${subject.name}
Grado: ${subject.grade}
Tema de la clase: ${currentTopic}
Características del estudiante: ${studentInfo}

El plan debe permitir que el estudiante participe activamente en el proceso educativo.

Incluye:

1. DESCRIPCIÓN DE LAS NECESIDADES EDUCATIVAS
Analiza brevemente las necesidades del estudiante.

2. OBJETIVOS DE APRENDIZAJE ADAPTADOS
Define objetivos realistas y alcanzables.

3. ESTRATEGIAS PEDAGÓGICAS
Describe estrategias para facilitar la comprensión del contenido.

4. ACTIVIDADES DIFERENCIADAS
Actividades que el estudiante pueda realizar según su ritmo de aprendizaje.

5. MATERIALES Y APOYOS
Recursos específicos que ayudarán al estudiante.

6. ADAPTACIONES EN LA EVALUACIÓN
Cómo se evaluará el aprendizaje de manera justa.

7. ESTRATEGIAS DE INTEGRACIÓN EN EL AULA
Cómo garantizar que el estudiante participe junto con el resto del grupo.

El plan debe ser práctico, aplicable y pedagógicamente sólido.`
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
            alert('¡Adaptación generada!');
        } catch (error) {
            console.error('Error:', error);
            alert('Error al generar la adaptación');
        }

        setLoading(false);
    };

    const generateReport = async (subject: Subject) => {
        setLoading(true);

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: `Actúa como un experto en gestión educativa y elaboración de informes institucionales.

Redacta un informe pedagógico formal, amplio y detallado sobre el desarrollo académico de la asignatura.

Asignatura: ${subject.name}
Grado: ${subject.grade}
Semestre: ${semester}

Datos del curso:
Clases realizadas: ${subject.lessons.length}
Evaluaciones aplicadas: ${subject.evaluations.length}
Adaptaciones curriculares: ${subject.adaptations.length}

El informe debe incluir:

1. INTRODUCCIÓN
Contexto del proceso educativo durante el semestre.

2. OBJETIVOS PEDAGÓGICOS
Descripción de los objetivos planteados para la asignatura.

3. DESARROLLO DE LAS ACTIVIDADES ACADÉMICAS
Explicación detallada de las metodologías utilizadas.

4. EVALUACIÓN DEL APRENDIZAJE
Análisis del proceso de evaluación y resultados obtenidos.

5. ATENCIÓN A LA DIVERSIDAD
Descripción de las adaptaciones curriculares realizadas.

6. LOGROS ACADÉMICOS
Principales avances observados en los estudiantes.

7. DIFICULTADES Y DESAFÍOS
Aspectos que representaron retos pedagógicos.

8. RECOMENDACIONES PEDAGÓGICAS
Sugerencias para mejorar el proceso educativo en el futuro.

El informe debe tener un tono formal, institucional y profesional.`
                })
            });

            const data = await response.json();

            const fullReport = `
═══════════════════════════════════════════════════
INFORME PEDAGÓGICO
═══════════════════════════════════════════════════

Asignatura: ${subject.name}
Grado: ${subject.grade}
Semestre: ${semester}
Fecha de generación: ${new Date().toLocaleDateString()}

${data.content}

═══════════════════════════════════════════════════
ANEXO: DETALLE DE ACTIVIDADES REALIZADAS
═══════════════════════════════════════════════════

PLANES DE CLASE DESARROLLADOS (${subject.lessons.length}):
${subject.lessons.map((l, i) => `${i+1}. Fecha: ${l.date} - Temas: ${l.topics}`).join('\n')}

EVALUACIONES APLICADAS (${subject.evaluations.length}):
${subject.evaluations.map((e, i) => `${i+1}. Fecha: ${e.date} - Tema: ${e.topic}`).join('\n')}

ADAPTACIONES CURRICULARES (${subject.adaptations.length}):
${subject.adaptations.map((a, i) => `${i+1}. Fecha: ${a.date} - Tema: ${a.topic}`).join('\n')}

NOTAS REGISTRADAS (${subject.grades.length}):
${subject.grades.map((g, i) => `${i+1}. ${g.studentName} - ${g.activity}: ${g.grade}/100`).join('\n')}
      `;

            const blob = new Blob([fullReport], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Informe_${subject.name}_${semester}_${new Date().toLocaleDateString().replace(/\//g, '-')}.txt`;
            a.click();
            URL.revokeObjectURL(url);

            alert('¡Informe descargado exitosamente!');
        } catch (error) {
            console.error('Error:', error);
            alert('Error al generar informe');
        }

        setLoading(false);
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
        alert('✅ Cambios guardados');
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
        alert('✅ Cambios guardados');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100" suppressHydrationWarning>
            {loading && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-xl">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                        <p className="mt-4 text-gray-700">Generando con IA...</p>
                    </div>
                </div>
            )}

            <header className="bg-white shadow-md">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Sparkles className="w-8 h-8 text-indigo-600" />
                            <h1 className="text-2xl font-bold text-gray-800">Asistente Docente IA</h1>
                        </div>
                        <div className="flex items-center gap-4">
                            <select
                                value={semester}
                                onChange={(e) => setSemester(e.target.value)}
                                className="px-4 py-2 border rounded-lg"
                            >
                                <option value="2024-1">2024-1</option>
                                <option value="2024-2">2024-2</option>
                                <option value="2025-1">2025-1</option>
                            </select>
                            <button
                                onClick={addSubject}
                                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
                            >
                                <Plus className="w-4 h-4" />
                                Nueva Asignatura
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 py-8">
                {subjects.length === 0 ? (
                    <div className="text-center py-16">
                        <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h2 className="text-2xl font-semibold text-gray-700 mb-2">¡Comienza tu semestre!</h2>
                        <p className="text-gray-600 mb-6">Añade tu primera asignatura</p>
                        <button
                            onClick={addSubject}
                            className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 inline-flex items-center gap-2"
                        >
                            <Plus className="w-5 h-5" />
                            Añadir Asignatura
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {subjects.map(subject => (
                            <div key={subject.id} className="bg-white rounded-xl shadow-lg p-6 relative">
                                <button
                                    onClick={() => deleteSubject(subject.id)}
                                    className="absolute top-4 right-4 p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                                    title="Eliminar asignatura"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>

                                <div className="flex items-start justify-between mb-4 pr-8">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-800">{subject.name}</h3>
                                        <p className="text-gray-600">Grado {subject.grade}</p>
                                    </div>
                                    <BookOpen className="w-6 h-6 text-indigo-600" />
                                </div>

                                <div className="space-y-2 mb-6 text-sm text-gray-600">
                                    <div
                                        className="flex justify-between hover:bg-gray-50 p-2 rounded cursor-pointer"
                                        onClick={() => {
                                            setSelectedSubject(subject);
                                            setShowLessonsModal(true);
                                        }}
                                    >
                                        <span>Clases:</span>
                                        <span className="font-semibold flex items-center gap-1">
                      {subject.lessons.length}
                                            <Eye className="w-3 h-3" />
                    </span>
                                    </div>
                                    <div
                                        className="flex justify-between hover:bg-gray-50 p-2 rounded cursor-pointer"
                                        onClick={() => {
                                            setSelectedSubject(subject);
                                            setShowEvaluationsModal(true);
                                        }}
                                    >
                                        <span>Evaluaciones:</span>
                                        <span className="font-semibold flex items-center gap-1">
                      {subject.evaluations.length}
                                            <Eye className="w-3 h-3" />
                    </span>
                                    </div>
                                    <div
                                        className="flex justify-between hover:bg-gray-50 p-2 rounded cursor-pointer"
                                        onClick={() => {
                                            setSelectedSubject(subject);
                                            setShowGradesModal(true);
                                        }}
                                    >
                                        <span>Notas:</span>
                                        <span className="font-semibold flex items-center gap-1">
                      {subject.grades.length}
                                            <Eye className="w-3 h-3" />
                    </span>
                                    </div>
                                    <div
                                        className="flex justify-between hover:bg-gray-50 p-2 rounded cursor-pointer"
                                        onClick={() => {
                                            setSelectedSubject(subject);
                                            setShowAdaptationsModal(true);
                                        }}
                                    >
                                        <span>Adaptaciones:</span>
                                        <span className="font-semibold flex items-center gap-1">
                      {subject.adaptations.length}
                                            <Eye className="w-3 h-3" />
                    </span>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <button
                                        onClick={() => generateLessonPlan(subject)}
                                        className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm"
                                    >
                                        <Calendar className="w-4 h-4" />
                                        Plan Semanal
                                    </button>

                                    <button
                                        onClick={() => generateEvaluation(subject)}
                                        className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm"
                                    >
                                        <ClipboardCheck className="w-4 h-4" />
                                        Crear Evaluación
                                    </button>

                                    <button
                                        onClick={() => addGrades(subject)}
                                        className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 text-sm"
                                    >
                                        <Users className="w-4 h-4" />
                                        Registrar Notas
                                    </button>

                                    <button
                                        onClick={() => generateAdaptation(subject)}
                                        className="w-full flex items-center justify-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 text-sm"
                                    >
                                        <Settings className="w-4 h-4" />
                                        Adaptación
                                    </button>

                                    <button
                                        onClick={() => generateReport(subject)}
                                        className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 text-sm"
                                    >
                                        <Download className="w-4 h-4" />
                                        Generar Informe
                                    </button>
                                </div>
                            </div>
                        ))}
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
                    <p className="text-gray-500 text-center py-8">No hay planes de clase todavía</p>
                ) : (
                    <div className="space-y-6">
                        {selectedSubject?.lessons.map((lesson, index) => (
                            <div key={lesson.id} className="border-2 border-gray-200 rounded-lg p-5 hover:shadow-lg transition bg-white">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex-1">
                                        <h3 className="font-bold text-xl text-gray-900">
                                            Plan #{selectedSubject.lessons.length - index}
                                        </h3>
                                        <p className="text-sm text-gray-600 mt-1">📅 Fecha: {lesson.date}</p>
                                        <p className="text-sm text-indigo-700 font-semibold mt-1">📚 Temas: {lesson.topics}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        {editingLessonId === lesson.id ? (
                                            <>
                                                <button
                                                    onClick={() => saveEditedLesson(selectedSubject.id, lesson.id)}
                                                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                                                    title="Guardar cambios"
                                                >
                                                    <Save className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={cancelEditing}
                                                    className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition"
                                                    title="Cancelar"
                                                >
                                                    <XIcon className="w-5 h-5" />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    onClick={() => startEditingLesson(lesson)}
                                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                                                    title="Editar"
                                                >
                                                    <Edit2 className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => exportLessonToPDF(lesson, selectedSubject.name, selectedSubject.grade)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                                    title="Exportar a PDF"
                                                >
                                                    <FileDown className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => exportLessonToWord(lesson, selectedSubject.name, selectedSubject.grade)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                                    title="Exportar a Word"
                                                >
                                                    <FileText className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => deleteLesson(selectedSubject.id, lesson.id)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                                                    title="Eliminar"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {editingLessonId === lesson.id ? (
                                    <div className="bg-white border-2 border-indigo-300 rounded-lg p-4">
              <textarea
                  value={editingContent}
                  onChange={(e) => setEditingContent(e.target.value)}
                  className="w-full h-96 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none font-mono text-sm"
                  placeholder="Edita el contenido aquí..."
              />
                                        <p className="text-xs text-gray-500 mt-2">
                                            💡 Tip: Puedes editar libremente el texto antes de exportar
                                        </p>
                                    </div>
                                ) : (
                                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-lg border border-indigo-200">
                                        <div className="prose prose-sm max-w-none text-gray-800 whitespace-pre-wrap leading-relaxed">
                                            {formatForDisplay(lesson.content)}
                                        </div>
                                    </div>
                                )}
                            </div>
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
                    <p className="text-gray-500 text-center py-8">No hay evaluaciones todavía</p>
                ) : (
                    <div className="space-y-6">
                        {selectedSubject?.evaluations.map((evaluation, index) => (
                            <div key={evaluation.id} className="border-2 border-gray-200 rounded-lg p-5 hover:shadow-lg transition bg-white">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex-1">
                                        <h3 className="font-bold text-xl text-gray-900">
                                            Evaluación #{selectedSubject.evaluations.length - index}
                                        </h3>
                                        <p className="text-sm text-gray-600 mt-1">📅 Fecha: {evaluation.date}</p>
                                        <p className="text-sm text-blue-700 font-semibold mt-1">📝 Tema: {evaluation.topic}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        {editingEvaluationId === evaluation.id ? (
                                            <>
                                                <button
                                                    onClick={() => saveEditedEvaluation(selectedSubject.id, evaluation.id)}
                                                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                                                    title="Guardar cambios"
                                                >
                                                    <Save className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={cancelEditing}
                                                    className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition"
                                                    title="Cancelar"
                                                >
                                                    <XIcon className="w-5 h-5" />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    onClick={() => startEditingEvaluation(evaluation)}
                                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                                                    title="Editar"
                                                >
                                                    <Edit2 className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => exportEvaluationToPDF(evaluation, selectedSubject.name, selectedSubject.grade)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                                    title="Exportar a PDF"
                                                >
                                                    <FileDown className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => exportEvaluationToWord(evaluation, selectedSubject.name, selectedSubject.grade)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                                    title="Exportar a Word"
                                                >
                                                    <FileText className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => deleteEvaluation(selectedSubject.id, evaluation.id)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                                                    title="Eliminar"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {editingEvaluationId === evaluation.id ? (
                                    <div className="bg-white border-2 border-blue-300 rounded-lg p-4">
              <textarea
                  value={editingContent}
                  onChange={(e) => setEditingContent(e.target.value)}
                  className="w-full h-96 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono text-sm"
                  placeholder="Edita el contenido aquí..."
              />
                                        <p className="text-xs text-gray-500 mt-2">
                                            💡 Tip: Puedes editar libremente el texto antes de exportar
                                        </p>
                                    </div>
                                ) : (
                                    <div className="bg-linear-to-br from-green-50 to-blue-50 p-5 rounded-lg border border-blue-200">
                                        <div className="prose prose-sm max-w-none text-gray-800 whitespace-pre-wrap leading-relaxed">
                                            {formatForDisplay(evaluation.content)}
                                        </div>
                                    </div>
                                )}
                            </div>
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
                    <p className="text-gray-500 text-center py-8">No hay notas registradas todavía</p>
                ) : (
                    <div className="space-y-3">
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Estudiante</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Actividad</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Nota</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Fecha</th>
                                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700"></th>
                                </tr>
                                </thead>
                                <tbody>
                                {selectedSubject?.grades.map((grade) => (
                                    <tr key={grade.id} className="border-b hover:bg-gray-50">
                                        <td className="px-4 py-3 text-sm">{grade.studentName}</td>
                                        <td className="px-4 py-3 text-sm">{grade.activity}</td>
                                        <td className="px-4 py-3 text-sm">
                        <span className={`font-semibold ${
                            grade.grade >= 70 ? 'text-green-600' :
                                grade.grade >= 60 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {grade.grade}/100
                        </span>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{grade.date}</td>
                                        <td className="px-4 py-3">
                                            <button
                                                onClick={() => deleteGrade(selectedSubject.id, grade.id)}
                                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                            <p className="text-sm font-semibold text-gray-700">
                                Promedio: {selectedSubject ? (
                                selectedSubject.grades.reduce((sum, g) => sum + g.grade, 0) / selectedSubject.grades.length
                            ).toFixed(2) : 0}/100
                            </p>
                        </div>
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
                    <p className="text-gray-500 text-center py-8">No hay adaptaciones curriculares todavía</p>
                ) : (
                    <div className="space-y-6">
                        {selectedSubject?.adaptations.map((adaptation, index) => (
                            <div key={adaptation.id} className="border-2 border-gray-200 rounded-lg p-5 hover:shadow-lg transition bg-white">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="font-bold text-xl text-gray-900">
                                            Adaptación #{selectedSubject.adaptations.length - index}
                                        </h3>
                                        <p className="text-sm text-gray-600 mt-1">📅 Fecha: {adaptation.date}</p>
                                        <p className="text-sm text-orange-700 font-semibold mt-1">📖 Tema: {adaptation.topic}</p>
                                        <p className="text-sm text-gray-700 mt-2 bg-yellow-50 p-2 rounded border-l-4 border-yellow-400">
                                            <span className="font-semibold">👤 Necesidades:</span> {adaptation.studentInfo}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => deleteAdaptation(selectedSubject.id, adaptation.id)}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                                    <div className="prose prose-sm max-w-none text-gray-800 whitespace-pre-wrap leading-relaxed">
                                        {adaptation.content}
                                    </div>
                                </div>

                        ))}
                    </div>
                )}
            </Modal>
        </div>
    );
}
