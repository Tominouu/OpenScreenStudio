import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TitleBar } from './TitleBar';
import { useUIStore } from '@/stores/ui-store';
import { useHotkeys } from '@/hooks/useHotkeys';
import { cn } from '@/lib/utils';

export function AppShell() {
  const { sidebarOpen } = useUIStore();

  useHotkeys();

  return (
    <div className="h-screen flex flex-col bg-surface-950 text-surface-100 overflow-hidden select-none">
      <TitleBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main
          className={cn(
            'flex-1 overflow-auto transition-all duration-300',
            sidebarOpen ? 'ml-64' : 'ml-0',
          )}
        >
          <div className="h-full p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
