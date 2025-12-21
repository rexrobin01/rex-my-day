import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  subValue?: string;
  variant?: 'default' | 'primary' | 'accent' | 'success';
  className?: string;
}

export const StatCard = ({ 
  icon, 
  label, 
  value, 
  subValue, 
  variant = 'default',
  className 
}: StatCardProps) => {
  const variants = {
    default: 'bg-card border-border',
    primary: 'bg-primary/10 border-primary/20',
    accent: 'bg-accent/10 border-accent/20',
    success: 'bg-success/10 border-success/20',
  };

  const iconVariants = {
    default: 'text-muted-foreground',
    primary: 'text-primary',
    accent: 'text-accent',
    success: 'text-success',
  };

  return (
    <div 
      className={cn(
        'p-4 rounded-xl border animate-fade-in',
        variants[variant],
        className
      )}
    >
      <div className={cn('mb-2', iconVariants[variant])}>
        {icon}
      </div>
      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
        {label}
      </p>
      <p className="text-2xl font-bold text-foreground mt-0.5">
        {value}
      </p>
      {subValue && (
        <p className="text-xs text-muted-foreground mt-1">
          {subValue}
        </p>
      )}
    </div>
  );
};
