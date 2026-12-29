import { LuzPage } from '@/components/luz/LuzPage';
import { luzMetadata } from '@/lib/luz/metadata';

export const metadata = luzMetadata('en');

export default function Page() {
  return <LuzPage lang="en" />;
}
