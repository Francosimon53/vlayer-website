import { LuzPage } from '@/components/luz/LuzPage';
import { luzMetadata } from '@/lib/luz/metadata';

export const metadata = luzMetadata('es');

export default function Page() {
  return <LuzPage lang="es" />;
}
