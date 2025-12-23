import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Wallet, FileText, CheckSquare, Target, BookOpen } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', icon: Home, labelKey: 'dashboard' },
  { path: '/expenses', icon: Wallet, labelKey: 'expenses' },
  { path: '/notes', icon: FileText, labelKey: 'notes' },
  { path: '/tasks', icon: CheckSquare, labelKey: 'tasks' },
  { path: '/habits', icon: Target, labelKey: 'habits' },
  { path: '/study', icon: BookOpen, labelKey: 'studyRoutine' },
];

export const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useApp();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-lg border-t border-border safe-bottom">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {navItems.map(({ path, icon: Icon, labelKey }) => {
          const isActive = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={cn(
                'flex flex-col items-center py-2 px-3 min-w-[60px] transition-all duration-200',
                isActive 
                  ? 'text-primary' 
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <div
                className={cn(
                  'p-1.5 rounded-xl transition-all duration-200',
                  isActive && 'bg-primary/10'
                )}
              >
                <Icon className={cn('w-5 h-5', isActive && 'stroke-[2.5]')} />
              </div>
              <span className={cn(
                'text-[10px] mt-0.5 font-medium',
                isActive && 'font-semibold'
              )}>
                {t(labelKey)}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
