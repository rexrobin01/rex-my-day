import { ReactNode } from 'react';
import { Header } from './Header';
import { BottomNav } from './BottomNav';

interface PageContainerProps {
  children: ReactNode;
  title?: string;
  showHeader?: boolean;
  showNav?: boolean;
}

export const PageContainer = ({ 
  children, 
  title, 
  showHeader = true, 
  showNav = true 
}: PageContainerProps) => {
  return (
    <div className="min-h-screen bg-background">
      {showHeader && <Header title={title} />}
      <main className="pb-20 max-w-lg mx-auto">
        {children}
      </main>
      {showNav && <BottomNav />}
    </div>
  );
};
