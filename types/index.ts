export interface Subject {
    id: number;
    name: string;
    grade: string;
    topics: string[];
    lessons: Lesson[];
    evaluations: Evaluation[];
    grades: Grade[];
    adaptations: Adaptation[];
}

export interface Lesson {
    id: number;
    date: string;
    topics: string;
    content: string;
}

export interface Evaluation {
    id: number;
    date: string;
    topic: string;
    content: string;
}

export interface Grade {
    id: number;
    studentName: string;
    grade: number;
    activity: string;
    date: string;
}

export interface Adaptation {
    id: number;
    date: string;
    studentInfo: string;
    topic: string;
    content: string;
}