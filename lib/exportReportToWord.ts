// exportReportToWord.ts
// Utility to export the pedagogical report as a .docx Word file with optional institutional logo

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  ImageRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ShadingType,
  LevelFormat,
  Header,
  Footer,
  PageNumber,
  PageBreak,
} from 'docx';

interface ReportData {
  subjectName: string;
  grade: string;
  semester: string;
  content: string;
  logoBase64?: string; // base64 string of the logo image
  logoMimeType?: string; // e.g. 'image/png' or 'image/jpeg'
}

/**
 * Parse the plain text content into structured paragraphs for the Word document.
 * Detects section headers (lines in ALL CAPS or with ═══) and regular text.
 */
function parseContentToParagraphs(content: string): Paragraph[] {
  const lines = content.split('\n');
  const paragraphs: Paragraph[] = [];

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      // Empty line → spacer paragraph
      paragraphs.push(new Paragraph({ children: [new TextRun('')], spacing: { after: 80 } }));
      continue;
    }

    // Section divider lines (═══...)
    if (/^[═=─-]{10,}/.test(trimmed)) {
      paragraphs.push(
        new Paragraph({
          border: {
            bottom: { style: BorderStyle.SINGLE, size: 6, color: '2E4057', space: 1 },
          },
          spacing: { before: 120, after: 120 },
          children: [],
        })
      );
      continue;
    }

    // Roman numeral main sections (I., II., III., etc.)
    if (/^[IVX]+\.\s+[A-ZÁÉÍÓÚÑ]/.test(trimmed)) {
      paragraphs.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 300, after: 120 },
          children: [new TextRun({ text: trimmed, bold: true, size: 28, color: '2E4057' })],
        })
      );
      continue;
    }

    // Lettered subsections (A., B., C.)
    if (/^[A-Z]\.\s+[A-ZÁÉÍÓÚÑ]/.test(trimmed)) {
      paragraphs.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 80 },
          children: [new TextRun({ text: trimmed, bold: true, size: 24, color: '3A7DB5' })],
        })
      );
      continue;
    }

    // Lines starting with a dash (list items)
    if (/^-\s+/.test(trimmed)) {
      paragraphs.push(
        new Paragraph({
          numbering: { reference: 'bullets', level: 0 },
          spacing: { after: 60 },
          children: [new TextRun({ text: trimmed.replace(/^-\s+/, ''), size: 22 })],
        })
      );
      continue;
    }

    // Lines with numbered items (1., 2., etc.)
    if (/^\d+\.\s+/.test(trimmed)) {
      paragraphs.push(
        new Paragraph({
          numbering: { reference: 'numbers', level: 0 },
          spacing: { after: 60 },
          children: [new TextRun({ text: trimmed.replace(/^\d+\.\s+/, ''), size: 22 })],
        })
      );
      continue;
    }

    // ALL CAPS lines → sub-heading
    if (trimmed === trimmed.toUpperCase() && trimmed.length > 5 && /[A-Z]/.test(trimmed)) {
      paragraphs.push(
        new Paragraph({
          spacing: { before: 160, after: 80 },
          children: [
            new TextRun({ text: trimmed, bold: true, size: 22, color: '1A1A2E', allCaps: true }),
          ],
        })
      );
      continue;
    }

    // Regular paragraph
    paragraphs.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [new TextRun({ text: trimmed, size: 22 })],
      })
    );
  }

  return paragraphs;
}

export async function exportReportToWord(data: ReportData): Promise<void> {
  const { subjectName, grade, semester, content, logoBase64, logoMimeType } = data;
  const today = new Date().toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // --- Cover page children ---
  const coverChildren: (Paragraph | Table)[] = [];

  // Logo (if provided)
  if (logoBase64) {
    try {
      // Convert base64 to Uint8Array
      const binaryStr = atob(logoBase64);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }

      const imageType = (logoMimeType || 'image/png').includes('jpeg') ? 'jpg' : 'png';

      coverChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 0, after: 200 },
          children: [
            new ImageRun({
              data: bytes,
              transformation: { width: 120, height: 80 },
              type: imageType as 'png' | 'jpg',
            }),
          ],
        })
      );
    } catch (e) {
      console.warn('Could not embed logo:', e);
    }
  }

  // Cover title block
  coverChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: logoBase64 ? 200 : 1440, after: 120 },
      children: [
        new TextRun({
          text: 'INFORME PEDAGÓGICO INSTITUCIONAL',
          bold: true,
          size: 40,
          color: '2E4057',
          allCaps: true,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({ text: `Período Académico: ${semester}`, bold: true, size: 28, color: '3A7DB5' }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
      children: [new TextRun({ text: '─────────────────────────────────', color: 'AAAAAA', size: 24 })],
    }),
    // Info table
  );

  // Info table
  const infoTableBorder = { style: BorderStyle.SINGLE, size: 1, color: 'D0D0D0' };
  const infoBorders = {
    top: infoTableBorder,
    bottom: infoTableBorder,
    left: infoTableBorder,
    right: infoTableBorder,
  };

  const makeInfoRow = (label: string, value: string) =>
    new TableRow({
      children: [
        new TableCell({
          borders: infoBorders,
          width: { size: 3000, type: WidthType.DXA },
          shading: { fill: 'EBF2FA', type: ShadingType.CLEAR },
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          children: [
            new Paragraph({
              children: [new TextRun({ text: label, bold: true, size: 22, color: '2E4057' })],
            }),
          ],
        }),
        new TableCell({
          borders: infoBorders,
          width: { size: 6360, type: WidthType.DXA },
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          children: [new Paragraph({ children: [new TextRun({ text: value, size: 22 })] })],
        }),
      ],
    });

  const infoTable = new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [3000, 6360],
    rows: [
      makeInfoRow('Asignatura:', subjectName),
      makeInfoRow('Nivel Educativo:', grade),
      makeInfoRow('Período Académico:', semester),
      makeInfoRow('Fecha de Elaboración:', today),
    ],
  });

  coverChildren.push(infoTable);

  // Page break after cover
  coverChildren.push(
    new Paragraph({
      children: [new PageBreak()],
    })
  );

  // --- Content section ---
  const contentParagraphs = parseContentToParagraphs(content);

  // --- Signature block at the end ---
  const signatureBlock: Paragraph[] = [
    new Paragraph({
      border: { top: { style: BorderStyle.SINGLE, size: 4, color: '2E4057', space: 1 } },
      spacing: { before: 600, after: 120 },
      children: [],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({ text: 'Firma del Docente: _________________________', size: 22, color: '555555' }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({ text: `Fecha: ${today}`, size: 22, color: '555555' }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: 'Vo.Bo. Coordinación Académica: _________________________',
          size: 22,
          color: '555555',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200 },
      children: [
        new TextRun({
          text: 'Documento generado con Asistente Docente IA',
          size: 18,
          color: 'AAAAAA',
          italics: true,
        }),
      ],
    }),
  ];

  // --- Build Document ---
  const doc = new Document({
    numbering: {
      config: [
        {
          reference: 'bullets',
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: '•',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 720, hanging: 360 } } },
            },
          ],
        },
        {
          reference: 'numbers',
          levels: [
            {
              level: 0,
              format: LevelFormat.DECIMAL,
              text: '%1.',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 720, hanging: 360 } } },
            },
          ],
        },
      ],
    },
    styles: {
      default: {
        document: { run: { font: 'Arial', size: 22 } },
      },
      paragraphStyles: [
        {
          id: 'Heading1',
          name: 'Heading 1',
          basedOn: 'Normal',
          next: 'Normal',
          quickFormat: true,
          run: { size: 28, bold: true, font: 'Arial', color: '2E4057' },
          paragraph: { spacing: { before: 300, after: 120 }, outlineLevel: 0 },
        },
        {
          id: 'Heading2',
          name: 'Heading 2',
          basedOn: 'Normal',
          next: 'Normal',
          quickFormat: true,
          run: { size: 24, bold: true, font: 'Arial', color: '3A7DB5' },
          paragraph: { spacing: { before: 200, after: 80 }, outlineLevel: 1 },
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                border: {
                  bottom: { style: BorderStyle.SINGLE, size: 4, color: '3A7DB5', space: 1 },
                },
                spacing: { after: 120 },
                children: [
                  new TextRun({
                    text: `Informe Pedagógico — ${subjectName} | ${grade} | ${semester}`,
                    size: 18,
                    color: '888888',
                    italics: true,
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                border: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: '3A7DB5', space: 1 },
                },
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: 'Página ', size: 18, color: '888888' }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 18,
                    color: '888888',
                  }),
                  new TextRun({ text: ' de ', size: 18, color: '888888' }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    size: 18,
                    color: '888888',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [...coverChildren, ...contentParagraphs, ...signatureBlock],
      },
    ],
  });

  // Generate and download — use toBlob() to avoid Node.js Buffer type conflicts in the browser
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Informe_Pedagogico_${subjectName}_${grade}_${semester}_${new Date()
    .toLocaleDateString('es-CO')
    .replace(/\//g, '-')}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}