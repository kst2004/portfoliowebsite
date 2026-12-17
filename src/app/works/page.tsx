import type { Metadata } from 'next';
import Archive from '../../components/works/Archive';

export const metadata: Metadata = {
  title: 'All Works',
  description:
    'The complete archive of product, brand identity, print and 3D visualization projects by Saiteja Kolan, each labelled with its status.',
  alternates: { canonical: '/works' },
};

export default function WorksPage() {
  return <Archive />;
}
