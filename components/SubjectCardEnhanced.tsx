'use client';

import { motion } from 'framer-motion';
import { BookOpen, Calendar, ClipboardCheck, Users, Settings, Download, Eye, Trash2 } from 'lucide-react';
import { Subject } from '@/types';

interface SubjectCardEnhancedProps {
  subject: Subject;
  index: number;
  onGenerateLessonPlan: (subject: Subject) => void;
  onGenerateEvaluation: (subject: Subject) => void;
  onAddGrades: (subject: Subject) => void;
  onGenerateAdaptation: (subject: Subject) => void;
  onGenerateReport: (subject: Subject) => void;
  onViewLessons: (subject: Subject) => void;
  onViewEvaluations: (subject: Subject) => void;
  onViewGrades: (subject: Subject) => void;
  onViewAdaptations: (subject: Subject) => void;
  onDelete: (id: number) => void;
}

export default function SubjectCardEnhanced({
  subject,
  index,
  onGenerateLessonPlan,
  onGenerateEvaluation,
  onAddGrades,
  onGenerateAdaptation,
  onGenerateReport,
  onViewLessons,
  onViewEvaluations,
  onViewGrades,
  onViewAdaptations,
  onDelete,
}: SubjectCardEnhancedProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      whileHover={{ y: -8 }}
      className="group relative"
    >
      {/* Glow effect */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl opacity-0 group-hover:opacity-100 blur transition duration-500" />
      
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
        {/* Delete button */}
        <button
          onClick={() => onDelete(subject.id)}
          className="absolute top-4 right-4 z-10 p-2 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 rounded-lg transition-all duration-200 opacity-0 group-hover:opacity-100"
        >
          <Trash2 className="w-4 h-4" />
        </button>

        {/* Header gradient */}
        <div className="h-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600" />

        <div className="p-6">
          {/* Title */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1 pr-8">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                {subject.name}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Grado {subject.grade}
              </p>
            </div>
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onViewLessons(subject)}
              className="p-3 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-xl transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-blue-700 dark:text-blue-400">
                  Clases
                </span>
                <Eye className="w-3 h-3 text-blue-600 dark:text-blue-400" />
              </div>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-300 mt-1">
                {subject.lessons.length}
              </p>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onViewEvaluations(subject)}
              className="p-3 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-xl transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-green-700 dark:text-green-400">
                  Evaluaciones
                </span>
                <Eye className="w-3 h-3 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-2xl font-bold text-green-900 dark:text-green-300 mt-1">
                {subject.evaluations.length}
              </p>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onViewGrades(subject)}
              className="p-3 bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-xl transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-purple-700 dark:text-purple-400">
                  Notas
                </span>
                <Eye className="w-3 h-3 text-purple-600 dark:text-purple-400" />
              </div>
              <p className="text-2xl font-bold text-purple-900 dark:text-purple-300 mt-1">
                {subject.grades.length}
              </p>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onViewAdaptations(subject)}
              className="p-3 bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/30 rounded-xl transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-orange-700 dark:text-orange-400">
                  Adaptaciones
                </span>
                <Eye className="w-3 h-3 text-orange-600 dark:text-orange-400" />
              </div>
              <p className="text-2xl font-bold text-orange-900 dark:text-orange-300 mt-1">
                {subject.adaptations.length}
              </p>
            </motion.button>
          </div>

          {/* Action buttons */}
          <div className="space-y-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onGenerateLessonPlan(subject)}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-2.5 rounded-xl shadow-lg hover:shadow-xl transition-all text-sm font-semibold"
            >
              <Calendar className="w-4 h-4" />
              Plan Semanal
            </motion.button>

            <div className="grid grid-cols-2 gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onGenerateEvaluation(subject)}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-3 py-2 rounded-xl shadow-md hover:shadow-lg transition-all text-xs font-semibold"
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                Evaluación
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onAddGrades(subject)}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-3 py-2 rounded-xl shadow-md hover:shadow-lg transition-all text-xs font-semibold"
              >
                <Users className="w-3.5 h-3.5" />
                Notas
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onGenerateAdaptation(subject)}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white px-3 py-2 rounded-xl shadow-md hover:shadow-lg transition-all text-xs font-semibold"
              >
                <Settings className="w-3.5 h-3.5" />
                Adaptación
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onGenerateReport(subject)}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-3 py-2 rounded-xl shadow-md hover:shadow-lg transition-all text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                Informe
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}