import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { Plus, Target, Trash2, Edit2, Flame, Check } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useApp } from '@/contexts/AppContext';
import { cn } from '@/lib/utils';

export const Habits = () => {
  const { habits, addHabit, updateHabit, deleteHabit, toggleHabitToday, t } = useApp();
  
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [form, setForm] = useState({
    name: '',
    repeat: 'daily' as 'daily' | 'weekly' | 'monthly',
    reminder: '',
  });

  const today = format(new Date(), 'yyyy-MM-dd');

  const sortedHabits = useMemo(() => {
    return [...habits].sort((a, b) => {
      const aCompleted = a.completedDates.includes(today);
      const bCompleted = b.completedDates.includes(today);
      if (aCompleted !== bCompleted) return aCompleted ? 1 : -1;
      return b.streak - a.streak;
    });
  }, [habits, today]);

  const completedToday = habits.filter(h => h.completedDates.includes(today)).length;

  const handleSubmit = () => {
    if (!form.name) return;
    
    if (editingId) {
      updateHabit(editingId, {
        name: form.name,
        repeat: form.repeat,
        reminder: form.reminder || undefined,
      });
    } else {
      addHabit({
        name: form.name,
        repeat: form.repeat,
        reminder: form.reminder || undefined,
      });
    }
    
    resetForm();
  };

  const resetForm = () => {
    setForm({ name: '', repeat: 'daily', reminder: '' });
    setEditingId(null);
    setIsOpen(false);
  };

  const handleEdit = (habit: typeof habits[0]) => {
    setForm({
      name: habit.name,
      repeat: habit.repeat,
      reminder: habit.reminder || '',
    });
    setEditingId(habit.id);
    setIsOpen(true);
  };

  return (
    <PageContainer title={t('habits')}>
      <div className="p-4 space-y-4">
        {/* Progress Header */}
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">{t('today')}</h3>
            <span className="text-sm text-muted-foreground">
              {completedToday}/{habits.length}
            </span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div 
              className="h-full bg-success rounded-full transition-all duration-500"
              style={{ width: habits.length ? `${(completedToday / habits.length) * 100}%` : '0%' }}
            />
          </div>
        </div>

        {/* Habits List */}
        {sortedHabits.length === 0 ? (
          <EmptyState
            icon={<Target className="w-16 h-16" />}
            title={t('noData')}
            description="Build better habits one day at a time"
            action={
              <Button onClick={() => setIsOpen(true)} className="mt-2">
                <Plus className="w-4 h-4 mr-2" />
                {t('addHabit')}
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {sortedHabits.map((habit, index) => {
              const isCompletedToday = habit.completedDates.includes(today);
              return (
                <div
                  key={habit.id}
                  className={cn(
                    "bg-card rounded-xl border border-border p-4 animate-slide-up transition-all",
                    isCompletedToday && "border-success/30 bg-success/5"
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleHabitToday(habit.id)}
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                        isCompletedToday
                          ? "bg-success text-success-foreground"
                          : "border-2 border-muted-foreground/30 hover:border-primary hover:bg-primary/10"
                      )}
                    >
                      {isCompletedToday && <Check className="w-5 h-5" />}
                    </button>
                    <div className="flex-1">
                      <h3 className={cn(
                        "font-semibold text-foreground",
                        isCompletedToday && "text-success"
                      )}>
                        {habit.name}
                      </h3>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                          {t(habit.repeat)}
                        </span>
                        {habit.streak > 0 && (
                          <span className="text-xs flex items-center gap-1 text-accent font-medium">
                            <Flame className="w-3 h-3" />
                            {habit.streak} {t('days')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground"
                        onClick={() => handleEdit(habit)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => deleteHabit(habit.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* FAB */}
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-24 right-4 h-14 w-14 rounded-full shadow-lg gradient-primary"
        >
          <Plus className="w-6 h-6" />
        </Button>

        {/* Add/Edit Dialog */}
        <Dialog open={isOpen} onOpenChange={(open) => !open && resetForm()}>
          <DialogContent className="max-w-[350px] rounded-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingId ? t('edit') : t('addHabit')}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div>
                <Label>Habit Name</Label>
                <Input
                  placeholder="e.g., Morning exercise"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <Label>Repeat</Label>
                <Select value={form.repeat} onValueChange={v => setForm({ ...form, repeat: v as any })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">{t('daily')}</SelectItem>
                    <SelectItem value="weekly">{t('weekly')}</SelectItem>
                    <SelectItem value="monthly">{t('monthly')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t('reminder')} (optional)</Label>
                <Input
                  type="time"
                  value={form.reminder}
                  onChange={e => setForm({ ...form, reminder: e.target.value })}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={resetForm} className="flex-1">
                  {t('cancel')}
                </Button>
                <Button onClick={handleSubmit} className="flex-1 gradient-primary">
                  {t('save')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </PageContainer>
  );
};

export default Habits;
