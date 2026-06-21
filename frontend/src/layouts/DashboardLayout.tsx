import { type ReactNode } from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
}

export default function DashboardLayout({ children, title }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen" style={{ background: '#0a0e17' }}>
      <Sidebar />
      <Topbar title={title} />
      <main className="ml-[280px] pt-16 min-h-screen">
        <div className="max-w-[1280px] mx-auto px-6 py-12 relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}
