// Convertir markdown a texto limpio y con formato legible
export const cleanMarkdown = (text: string): string => {
    let cleaned = text;

    // Remover asteriscos de negrita y cursiva
    cleaned = cleaned.replace(/\*\*\*(.+?)\*\*\*/g, '$1'); // ***texto***
    cleaned = cleaned.replace(/\*\*(.+?)\*\*/g, '$1');     // **texto**
    cleaned = cleaned.replace(/\*(.+?)\*/g, '$1');         // *texto*
    cleaned = cleaned.replace(/_(.+?)_/g, '$1');           // _texto_

    // Remover # de encabezados pero mantener el texto
    cleaned = cleaned.replace(/^#{1,6}\s+/gm, '');

    // Convertir listas con - o * a texto simple con bullet
    cleaned = cleaned.replace(/^\s*[-*]\s+/gm, '• ');

    // Convertir listas numeradas
    cleaned = cleaned.replace(/^\s*\d+\.\s+/gm, '');

    // Remover código inline
    cleaned = cleaned.replace(/`(.+?)`/g, '$1');

    // Remover bloques de código
    cleaned = cleaned.replace(/```[\s\S]*?```/g, '');

    return cleaned.trim();
};

// Formatear texto para mejor legibilidad
export const formatForDisplay = (text: string): string => {
    let formatted = cleanMarkdown(text);

    // Asegurar doble salto de línea entre secciones
    formatted = formatted.replace(/\n{3,}/g, '\n\n');

    return formatted;
};