import type { ReactNode } from 'react';
import { Navbar } from './Navbar';

interface Props {
  children: ReactNode;
}

export function AppShell({ children }: Props) {
  return (
    <div className="min-h-screen bg-dark-950">
      <Navbar />
      <main className="p-3 sm:p-4 md:p-6">{children}</main>
    </div>
  );
}
