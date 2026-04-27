import { BookOpen, Calendar, ClipboardCheck, Users, Settings, Download } from 'lucide-react';
import { Subject } from '@/types';

interface SubjectCardProps {
    subject: Subject;
    onGenerateLessonPlan: (subject: Subject) => void;
    onGenerateEvaluation: (subject: Subject) => void;
    onAddGrades: (subject: Subject) => void;
    onGenerateAdaptation: (subject: Subject) => void;
    onGenerateReport: (subject: Subject) => void;
}

export default function SubjectCard({
                                        subject,
                                        onGenerateLessonPlan,
                                        onGenerateEvaluation,
                                        onAddGrades,
                                        onGenerateAdaptation,
                                        onGenerateReport
                                    }: SubjectCardProps) {
    return (
        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-start justify-between mb-4">
                <div>
                    <h3 className="text-xl font-bold text-gray-800">{subject.name}</h3>
                    <p className="text-gray-600">Grado {subject.grade}</p>
                </div>
                <BookOpen className="w-6 h-6 text-indigo-600" />
            </div>

            <div className="space-y-2 mb-6 text-sm text-gray-600">
                <div className="flex justify-between">
                    <span>Clases preparadas:</span>
                    <span className="font-semibold">{subject.lessons.length}</span>
                </div>
                <div className="flex justify-between">
                    <span>Evaluaciones:</span>
                    <span className="font-semibold">{subject.evaluations.length}</span>
                </div>
                <div className="flex justify-between">
                    <span>Notas registradas:</span>
                    <span className="font-semibold">{subject.grades.length}</span>
                </div>
                <div className="flex justify-between">
                    <span>Adaptaciones:</span>
                    <span className="font-semibold">{subject.adaptations.length}</span>
                </div>
            </div>

            <div className="space-y-2">
                <button
                    onClick={() => onGenerateLessonPlan(subject)}
                    className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm"
                >
                    <Calendar className="w-4 h-4" />
                    Plan Semanal
                </button>

                <button
                    onClick={() => onGenerateEvaluation(subject)}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
                >
                    <ClipboardCheck className="w-4 h-4" />
                    Crear Evaluación
                </button>

                <button
                    onClick={() => onAddGrades(subject)}
                    className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition text-sm"
                >
                    <Users className="w-4 h-4" />
                    Registrar Notas
                </button>

                <button
                    onClick={() => onGenerateAdaptation(subject)}
                    className="w-full flex items-center justify-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition text-sm"
                >
                    <Settings className="w-4 h-4" />
                    Adaptación Curricular
                </button>

                <button
                    onClick={() => onGenerateReport(subject)}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm"
                >
                    <Download className="w-4 h-4" />
                    Generar Informe
                </button>
            </div>
        </div>
    );
}