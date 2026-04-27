import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } from 'docx';
import { saveAs } from 'file-saver';
import {Evaluation, Lesson} from "@/types";

// ==================== LIMPIAR MARKDOWN ====================

const cleanMarkdown = (text: string): string => {
    let cleaned = text;

    // Remover asteriscos de negrita y cursiva
    cleaned = cleaned.replace(/\*\*\*(.+?)\*\*\*/g, '$1'); // ***texto***
    cleaned = cleaned.replace(/\*\*(.+?)\*\*/g, '$1');     // **texto**
    cleaned = cleaned.replace(/\*(.+?)\*/g, '$1');         // *texto*

    return cleaned;
};

// ==================== EXPORTAR PLAN DE CLASE A PDF ====================

export const exportLessonToPDF = (lesson: Lesson, subjectName: string, grade: string) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const maxWidth = pageWidth - 2 * margin;
    let yPosition = margin;

    const checkPageBreak = (spaceNeeded: number = 10) => {
        if (yPosition + spaceNeeded > pageHeight - 30) {
            doc.addPage();
            yPosition = margin;
            return true;
        }
        return false;
    };

    const addText = (text: string, fontSize: number, isBold: boolean = false, color: [number, number, number] = [0, 0, 0], indent: number = 0) => {
        doc.setFontSize(fontSize);
        doc.setTextColor(color[0], color[1], color[2]);
        doc.setFont('helvetica', isBold ? 'bold' : 'normal');

        const lines = doc.splitTextToSize(text, maxWidth - indent);

        lines.forEach((line: string) => {
            checkPageBreak();
            doc.text(line, margin + indent, yPosition);
            yPosition += fontSize * 0.5;
        });
    };

    // Header institucional
    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, pageWidth, 35, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('PLAN DE CLASE', pageWidth / 2, 15, { align: 'center' });

    doc.setFontSize(12);
    doc.text(subjectName, pageWidth / 2, 25, { align: 'center' });

    yPosition = 45;
    doc.setTextColor(0, 0, 0);

    // Información
    addText(`Asignatura: ${subjectName}`, 11, true);
    addText(`Grado: ${grade}`, 11, true);
    addText(`Temas: ${lesson.topics}`, 11, false);
    addText(`Fecha de creación: ${lesson.date}`, 10, false, [100, 100, 100]);

    yPosition += 5;
    doc.setDrawColor(79, 70, 229);
    doc.setLineWidth(0.5);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 8;

    // Limpiar markdown del contenido
    const cleanContent = cleanMarkdown(lesson.content);
    const lines = cleanContent.split('\n');

    lines.forEach((line: string) => {
        const trimmed = line.trim();

        if (!trimmed) {
            yPosition += 3;
            return;
        }

        // Detectar encabezados principales (líneas que terminan en :)
        if (trimmed.endsWith(':') && !trimmed.startsWith('*') && !trimmed.startsWith('-')) {
            yPosition += 5;
            checkPageBreak(15);

            // Si es un día de la semana, color especial
            if (trimmed.match(/^(Lunes|Martes|Miércoles|Miercoles|Jueves|Viernes)/i)) {
                doc.setFillColor(240, 245, 255);
                doc.rect(margin - 2, yPosition - 4, maxWidth + 4, 10, 'F');
                addText(trimmed.toUpperCase(), 11, true, [37, 99, 235]);
            } else {
                addText(trimmed.toUpperCase(), 11, true, [79, 70, 229]);
            }
            yPosition += 2;
        }
        // Detectar items con bullet (* o -)
        else if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
            const text = trimmed.substring(1).trim();
            addText(`• ${text}`, 10, false, [0, 0, 0], 5);
            yPosition += 1;
        }
        // Texto normal
        else {
            addText(trimmed, 10, false, [40, 40, 40]);
            yPosition += 1;
        }
    });

    // Footer
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(
            `Generado por Asistente Docente IA - ${new Date().toLocaleDateString()}`,
            pageWidth / 2,
            pageHeight - 10,
            { align: 'center' }
        );
        doc.text(
            `Página ${i} de ${totalPages}`,
            pageWidth - margin,
            pageHeight - 10,
            { align: 'right' }
        );
    }

    doc.save(`Plan_Clase_${subjectName}_${lesson.date.replace(/\//g, '-')}.pdf`);
};

// ==================== EXPORTAR PLAN DE CLASE A WORD ====================

export const exportLessonToWord = async (lesson: Lesson, subjectName: string, grade: string) => {
    const cleanContent = cleanMarkdown(lesson.content);
    const lines = cleanContent.split('\n');

    const paragraphs: Paragraph[] = [
        // Header
        new Paragraph({
            text: 'PLAN DE CLASE',
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
            shading: {
                fill: '4F46E5',
                color: 'FFFFFF',
            },
        }),

        new Paragraph({
            text: subjectName,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
            shading: {
                fill: '4F46E5',
                color: 'FFFFFF',
            },
        }),

        // Información
        new Paragraph({
            children: [
                new TextRun({ text: 'Asignatura: ', bold: true }),
                new TextRun({ text: subjectName }),
            ],
            spacing: { after: 100 },
        }),

        new Paragraph({
            children: [
                new TextRun({ text: 'Grado: ', bold: true }),
                new TextRun({ text: grade }),
            ],
            spacing: { after: 100 },
        }),

        new Paragraph({
            children: [
                new TextRun({ text: 'Temas: ', bold: true }),
                new TextRun({ text: lesson.topics }),
            ],
            spacing: { after: 100 },
        }),

        new Paragraph({
            children: [
                new TextRun({
                    text: `Fecha de creación: ${lesson.date}`,
                    italics: true,
                    color: '666666',
                }),
            ],
            spacing: { after: 400 },
        }),

        new Paragraph({
            text: '',
            border: {
                top: { color: '4F46E5', space: 1, style: BorderStyle.SINGLE, size: 10 },
            },
            spacing: { after: 400 },
        }),
    ];

    // Contenido
    lines.forEach((line: string) => {
        const trimmed = line.trim();
        if (!trimmed) return;

        // Encabezados
        if (trimmed.endsWith(':') && !trimmed.startsWith('*') && !trimmed.startsWith('-')) {
            paragraphs.push(
                new Paragraph({
                    text: trimmed,
                    heading: HeadingLevel.HEADING_2,
                    spacing: { before: 300, after: 200 },
                    shading: {
                        fill: trimmed.match(/^(Lunes|Martes|Miércoles|Jueves|Viernes)/i) ? 'E0E7FF' : 'EEF2FF',
                    },
                })
            );
        }
        // Items con bullet
        else if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
            const text = trimmed.substring(1).trim();
            paragraphs.push(
                new Paragraph({
                    text: text,
                    bullet: { level: 0 },
                    spacing: { after: 120 },
                })
            );
        }
        // Texto normal
        else {
            paragraphs.push(
                new Paragraph({
                    text: trimmed,
                    spacing: { after: 120 },
                })
            );
        }
    });

    // Footer
    paragraphs.push(
        new Paragraph({
            text: '',
            spacing: { before: 600 },
            border: {
                top: { color: 'CCCCCC', space: 1, style: BorderStyle.SINGLE, size: 6 },
            },
        }),
        new Paragraph({
            children: [
                new TextRun({
                    text: `Generado por Asistente Docente IA - ${new Date().toLocaleDateString()}`,
                    italics: true,
                    size: 18,
                    color: '666666',
                }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 200 },
        })
    );

    const doc = new Document({
        sections: [{
            properties: {
                page: {
                    margin: {
                        top: 1440,
                        right: 1440,
                        bottom: 1440,
                        left: 1440,
                    },
                },
            },
            children: paragraphs,
        }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `Plan_Clase_${subjectName}_${lesson.date.replace(/\//g, '-')}.docx`);
};

// ==================== EXPORTAR ADAPTACIÓN A PDF ====================

export const exportAdaptationToPDF = (adaptation: any, subjectName: string, grade: string) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const maxWidth = pageWidth - 2 * margin;
  let yPosition = margin;

  const checkPageBreak = (spaceNeeded: number = 10) => {
    if (yPosition + spaceNeeded > pageHeight - 30) {
      doc.addPage();
      yPosition = margin;
      return true;
    }
    return false;
  };

  const addText = (text: string, fontSize: number, isBold: boolean = false, color: [number, number, number] = [0, 0, 0], indent: number = 0) => {
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');

    const lines = doc.splitTextToSize(text, maxWidth - indent);
    
    lines.forEach((line: string) => {
      checkPageBreak();
      doc.text(line, margin + indent, yPosition);
      yPosition += fontSize * 0.5;
    });
  };

  // Header institucional
  doc.setFillColor(255, 111, 0); // Naranja
  doc.rect(0, 0, pageWidth, 35, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('ADAPTACIÓN CURRICULAR', pageWidth / 2, 15, { align: 'center' });
  
  doc.setFontSize(12);
  doc.text(subjectName, pageWidth / 2, 25, { align: 'center' });

  yPosition = 45;
  doc.setTextColor(0, 0, 0);

  // Información
  addText(`Asignatura: ${subjectName}`, 11, true);
  addText(`Grado: ${grade}`, 11, true);
  addText(`Tema: ${adaptation.topic}`, 11, false);
  addText(`Necesidades del estudiante: ${adaptation.studentInfo}`, 10, false);
  addText(`Fecha de creación: ${adaptation.date}`, 10, false, [100, 100, 100]);
  
  yPosition += 5;
  doc.setDrawColor(255, 111, 0);
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 8;

  // Limpiar markdown del contenido
  const cleanContent = cleanMarkdown(adaptation.content);
  const lines = cleanContent.split('\n');
  
  lines.forEach((line: string) => {
    const trimmed = line.trim();
    
    if (!trimmed) {
      yPosition += 3;
      return;
    }

    // Detectar encabezados principales
    if (trimmed.endsWith(':') && !trimmed.startsWith('*') && !trimmed.startsWith('-')) {
      yPosition += 5;
      checkPageBreak(15);
      doc.setFillColor(255, 245, 230);
      doc.rect(margin - 2, yPosition - 4, maxWidth + 4, 10, 'F');
      addText(trimmed.toUpperCase(), 11, true, [255, 111, 0]);
      yPosition += 2;
    }
    // Detectar items con bullet
    else if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
      const text = trimmed.substring(1).trim();
      addText(`• ${text}`, 10, false, [0, 0, 0], 5);
      yPosition += 1;
    }
    // Texto normal
    else {
      addText(trimmed, 10, false, [40, 40, 40]);
      yPosition += 1;
    }
  });

  // Footer
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text(
      `Generado por Asistente Docente IA - ${new Date().toLocaleDateString()}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
    doc.text(
      `Página ${i} de ${totalPages}`,
      pageWidth - margin,
      pageHeight - 10,
      { align: 'right' }
    );
  }

  doc.save(`Adaptacion_${subjectName}_${adaptation.topic.replace(/\s+/g, '_')}.pdf`);
};

// ==================== EXPORTAR ADAPTACIÓN A WORD ====================

export const exportAdaptationToWord = async (adaptation: any, subjectName: string, grade: string) => {
  const cleanContent = cleanMarkdown(adaptation.content);
  const lines = cleanContent.split('\n');
  
  const paragraphs: Paragraph[] = [
    // Header
    new Paragraph({
      text: 'ADAPTACIÓN CURRICULAR',
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      shading: {
        fill: 'FF6F00',
        color: 'FFFFFF',
      },
    }),
    
    new Paragraph({
      text: subjectName,
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      shading: {
        fill: 'FF6F00',
        color: 'FFFFFF',
      },
    }),
    
    // Información
    new Paragraph({
      children: [
        new TextRun({ text: 'Asignatura: ', bold: true }),
        new TextRun({ text: subjectName }),
      ],
      spacing: { after: 100 },
    }),
    
    new Paragraph({
      children: [
        new TextRun({ text: 'Grado: ', bold: true }),
        new TextRun({ text: grade }),
      ],
      spacing: { after: 100 },
    }),
    
    new Paragraph({
      children: [
        new TextRun({ text: 'Tema: ', bold: true }),
        new TextRun({ text: adaptation.topic }),
      ],
      spacing: { after: 100 },
    }),

    new Paragraph({
      children: [
        new TextRun({ text: 'Necesidades del estudiante: ', bold: true }),
        new TextRun({ text: adaptation.studentInfo }),
      ],
      spacing: { after: 100 },
      shading: {
        fill: 'FFF3E0',
      },
    }),
    
    new Paragraph({
      children: [
        new TextRun({ 
          text: `Fecha de creación: ${adaptation.date}`,
          italics: true,
          color: '666666',
        }),
      ],
      spacing: { after: 400 },
    }),
    
    new Paragraph({
      text: '',
      border: {
        top: { color: 'FF6F00', space: 1, style: BorderStyle.SINGLE, size: 10 },
      },
      spacing: { after: 400 },
    }),
  ];

  // Contenido
  lines.forEach((line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    // Encabezados
    if (trimmed.endsWith(':') && !trimmed.startsWith('*') && !trimmed.startsWith('-')) {
      paragraphs.push(
        new Paragraph({
          text: trimmed,
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 300, after: 200 },
          shading: {
            fill: 'FFF3E0',
          },
        })
      );
    }
    // Items con bullet
    else if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
      const text = trimmed.substring(1).trim();
      paragraphs.push(
        new Paragraph({
          text: text,
          bullet: { level: 0 },
          spacing: { after: 120 },
        })
      );
    }
    // Texto normal
    else {
      paragraphs.push(
        new Paragraph({
          text: trimmed,
          spacing: { after: 120 },
        })
      );
    }
  });

  // Footer
  paragraphs.push(
    new Paragraph({
      text: '',
      spacing: { before: 600 },
      border: {
        top: { color: 'CCCCCC', space: 1, style: BorderStyle.SINGLE, size: 6 },
      },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Generado por Asistente Docente IA - ${new Date().toLocaleDateString()}`,
          italics: true,
          size: 18,
          color: '666666',
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { before: 200 },
    })
  );

  const doc = new Document({
    sections: [{
      properties: {
        page: {
          margin: {
            top: 1440,
            right: 1440,
            bottom: 1440,
            left: 1440,
          },
        },
      },
      children: paragraphs,
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Adaptacion_${subjectName}_${adaptation.topic.replace(/\s+/g, '_')}.docx`);
};

// ==================== EXPORTAR EVALUACIÓN A PDF ====================

export const exportEvaluationToPDF = (evaluation: Evaluation, subjectName: string, grade: string) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const maxWidth = pageWidth - 2 * margin;
    let yPosition = margin;

    const checkPageBreak = () => {
        if (yPosition > pageHeight - 30) {
            doc.addPage();
            yPosition = margin;
        }
    };

    // Header
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, pageWidth, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('EVALUACIÓN', pageWidth / 2, 15, { align: 'center' });
    doc.setFontSize(14);
    doc.text(subjectName, pageWidth / 2, 27, { align: 'center' });

    yPosition = 50;
    doc.setTextColor(0, 0, 0);

    // Información del estudiante
    doc.setDrawColor(37, 99, 235);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 7;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('INFORMACIÓN DEL ESTUDIANTE', margin, yPosition);
    yPosition += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Nombre: ___________________________________________', margin, yPosition);
    yPosition += 7;
    doc.text('Grado: ___________     Fecha: ___________     Nota: ___________', margin, yPosition);
    yPosition += 10;

    doc.setDrawColor(37, 99, 235);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 10;

    doc.setFont('helvetica', 'bold');
    doc.text(`Tema: ${evaluation.topic}`, margin, yPosition);
    yPosition += 10;

    // Contenido limpio
    const cleanContent = cleanMarkdown(evaluation.content);
    const lines = doc.splitTextToSize(cleanContent, maxWidth);

    doc.setFont('helvetica', 'normal');
    lines.forEach((line: string) => {
        checkPageBreak();
        doc.text(line, margin, yPosition);
        yPosition += 5;
    });

    // Footer
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(
            `Generado por Asistente Docente IA - ${new Date().toLocaleDateString()}`,
            pageWidth / 2,
            pageHeight - 10,
            { align: 'center' }
        );
        doc.text(`Página ${i} de ${totalPages}`, pageWidth - margin, pageHeight - 10, { align: 'right' });
    }

    doc.save(`Evaluacion_${subjectName}_${evaluation.topic.replace(/\s+/g, '_')}.pdf`);
};

// ==================== EXPORTAR EVALUACIÓN A WORD ====================

export const exportEvaluationToWord = async (evaluation: Evaluation, subjectName: string, grade: string) => {
    const cleanContent = cleanMarkdown(evaluation.content);

    const paragraphs: Paragraph[] = [
        new Paragraph({
            text: 'EVALUACIÓN',
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            shading: { fill: '2563EB', color: 'FFFFFF' },
            spacing: { after: 100 },
        }),
        new Paragraph({
            text: subjectName,
            alignment: AlignmentType.CENTER,
            shading: { fill: '2563EB', color: 'FFFFFF' },
            spacing: { after: 400 },
        }),
        new Paragraph({
            text: 'INFORMACIÓN DEL ESTUDIANTE',
            heading: HeadingLevel.HEADING_2,
            shading: { fill: 'EFF6FF' },
            spacing: { after: 150 },
        }),
        new Paragraph({
            children: [
                new TextRun({ text: 'Nombre: ', bold: true }),
                new TextRun({ text: '___________________________________________' }),
            ],
            spacing: { after: 150 },
        }),
        new Paragraph({
            children: [
                new TextRun({ text: 'Grado: ', bold: true }),
                new TextRun({ text: '___________     ' }),
                new TextRun({ text: 'Fecha: ', bold: true }),
                new TextRun({ text: '___________     ' }),
                new TextRun({ text: 'Nota: ', bold: true }),
                new TextRun({ text: '___________' }),
            ],
            spacing: { after: 300 },
        }),
        new Paragraph({
            children: [
                new TextRun({ text: 'Tema: ', bold: true }),
                new TextRun({ text: evaluation.topic }),
            ],
            spacing: { after: 400 },
        }),
    ];

    // Contenido
    cleanContent.split('\n').forEach((line: string) => {
        if (line.trim()) {
            paragraphs.push(
                new Paragraph({
                    text: line.trim(),
                    spacing: { after: 120 },
                })
            );
        }
    });

    const doc = new Document({
        sections: [{ children: paragraphs }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `Evaluacion_${subjectName}_${evaluation.topic.replace(/\s+/g, '_')}.docx`);

    
};

