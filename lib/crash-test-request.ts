/** Where a request for a crash test goes. */
export const ASK_ADDRESS = 'hello@vlayer.app';

const MAIL = {
  en: {
    subject: 'Crash test for our software',
    body: [
      'What does your software do, and who uses it?',
      'Where does it keep patient data?',
      'Does it use AI that can read that data?',
      'Please don’t include real patient data in this email.',
    ],
  },
  es: {
    subject: 'Prueba de choque para nuestro software',
    body: [
      '¿Qué hace tu software y quién lo usa?',
      '¿Dónde guarda los datos de pacientes?',
      '¿Usa una IA que pueda leer esos datos?',
      'Por favor, no incluyas datos de pacientes reales en este correo.',
    ],
  },
} as const;

/** A link that opens an email to us, already written. */
export function emailTo(subject: string, text: string): string {
  const body = text.replace(/\r?\n/g, '\r\n');
  return `mailto:${ASK_ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** A link that opens an email with what we need to know to answer, and room to write under each question. */
export function askForATest(lang: keyof typeof MAIL): string {
  const { subject, body } = MAIL[lang];
  return emailTo(subject, body.join('\n\n\n'));
}
