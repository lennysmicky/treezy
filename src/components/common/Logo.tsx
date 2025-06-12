import type { FC } from 'react';
import Link from 'next/link';
import { TreePine } from 'lucide-react';

const Logo: FC = () => {
  return (
    <Link href="/" className="flex items-center space-x-2 text-primary hover:text-primary/80 transition-colors">
      <TreePine className="h-8 w-8" />
      <span className="text-2xl font-bold font-headline">Arboreal Vista</span>
    </Link>
  );
};

export default Logo;
