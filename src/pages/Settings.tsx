import { Moon, Sun, Globe, Shield, Database, Bell } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useApp } from '@/contexts/AppContext';
import { cn } from '@/lib/utils';

export const Settings = () => {
  const { theme, setTheme, language, setLanguage, t } = useApp();

  const settingsGroups = [
    {
      title: 'Appearance',
      items: [
        {
          icon: theme === 'light' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />,
          label: t('theme'),
          description: theme === 'light' ? t('light') : t('dark'),
          action: (
            <Switch
              checked={theme === 'dark'}
              onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
            />
          ),
        },
        {
          icon: <Globe className="w-5 h-5" />,
          label: t('language'),
          description: language === 'en' ? 'English' : 'বাংলা',
          action: (
            <div className="flex gap-2">
              <Button
                variant={language === 'en' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLanguage('en')}
                className={cn(language === 'en' && 'gradient-primary')}
              >
                EN
              </Button>
              <Button
                variant={language === 'bn' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLanguage('bn')}
                className={cn(language === 'bn' && 'gradient-primary')}
              >
                বাং
              </Button>
            </div>
          ),
        },
      ],
    },
    {
      title: 'Privacy & Security',
      items: [
        {
          icon: <Shield className="w-5 h-5" />,
          label: 'Guest Mode',
          description: 'No login required',
          action: (
            <span className="text-xs px-2 py-1 rounded-full bg-success/10 text-success font-medium">
              Active
            </span>
          ),
        },
        {
          icon: <Database className="w-5 h-5" />,
          label: 'Local Storage',
          description: 'All data stays on device',
          action: (
            <span className="text-xs px-2 py-1 rounded-full bg-success/10 text-success font-medium">
              Enabled
            </span>
          ),
        },
        {
          icon: <Bell className="w-5 h-5" />,
          label: 'Notifications',
          description: 'Local reminders only',
          action: (
            <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
              Local
            </span>
          ),
        },
      ],
    },
  ];

  return (
    <PageContainer title={t('settings')}>
      <div className="p-4 space-y-6">
        {/* App Info */}
        <div className="text-center py-6">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl gradient-primary flex items-center justify-center shadow-glow">
            <span className="text-3xl font-bold text-primary-foreground">R</span>
          </div>
          <h2 className="text-xl font-bold text-foreground">REX</h2>
          <p className="text-sm text-muted-foreground mt-1">Personal Productivity App</p>
          <p className="text-xs text-muted-foreground mt-0.5">Version 1.0.0</p>
        </div>

        {/* Settings Groups */}
        {settingsGroups.map((group, groupIndex) => (
          <div key={groupIndex} className="space-y-2">
            <h3 className="text-sm font-semibold text-muted-foreground px-1 uppercase tracking-wide">
              {group.title}
            </h3>
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              {group.items.map((item, itemIndex) => (
                <div
                  key={itemIndex}
                  className={cn(
                    "flex items-center justify-between p-4",
                    itemIndex !== group.items.length - 1 && "border-b border-border"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-muted-foreground">{item.icon}</div>
                    <div>
                      <p className="font-medium text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                  {item.action}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Privacy Notice */}
        <div className="bg-primary/5 rounded-xl p-4 border border-primary/20">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h4 className="font-semibold text-foreground text-sm">Your Privacy Matters</h4>
              <p className="text-xs text-muted-foreground mt-1">
                REX is designed for offline personal use. All your data is stored locally on your device. 
                No cloud storage, no data sharing, no tracking.
              </p>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
};

export default Settings;
