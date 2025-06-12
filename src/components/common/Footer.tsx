import type { FC } from 'react';

const Footer: FC = () => {
  return (
    <footer className="bg-card shadow-t-md mt-auto">
      <div className="container mx-auto px-4 py-6 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Arboreal Vista. All rights reserved.</p>
        <p className="text-sm">Nurturing nature, one tree at a time.</p>
      </div>
    </footer>
  );
};

export default Footer;
