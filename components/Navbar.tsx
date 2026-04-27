import { Sparkles } from 'lucide-react';

interface NavbarProps {
    semester: string;
    setSemester: (semester: string) => void;
    onAddSubject: () => void;
}

export default function Navbar({ semester, setSemester, onAddSubject }: NavbarProps) {
    return (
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
                            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="2024-1">2024-1</option>
                            <option value="2024-2">2024-2</option>
                            <option value="2025-1">2025-1</option>
                            <option value="2025-2">2025-2</option>
                        </select>
                        <button
                            onClick={onAddSubject}
                            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                        >
                            <span className="text-xl">+</span>
                            Nueva Asignatura
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}