import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface QuickActionProps {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  variant?: 'default' | 'primary' | 'accent';
  className?: string;
}

export const QuickAction = ({ 
  icon, 
  label, 
  onClick, 
  variant = 'default',
  className 
}: QuickActionProps) => {
  const variants = {
    default: 'bg-secondary hover:bg-secondary/80 text-secondary-foreground',
    primary: 'gradient-primary text-primary-foreground shadow-glow',
    accent: 'gradient-accent text-accent-foreground',
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-center justify-center p-4 rounded-xl transition-all duration-200 active:scale-95',
        variants[variant],
        className
      )}
    >
      <div className="mb-2">{icon}</div>
      <span className="text-xs font-semibold">{label}</span>
    </button>
  );
};
