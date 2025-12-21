import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { format, parseISO, isToday, isTomorrow, isPast } from 'date-fns';
import { Plus, CheckSquare, Trash2, Edit2, Circle, CheckCircle2, Flag } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

const priorityColors = {
  low: 'text-success',
  medium: 'text-accent',
  high: 'text-destructive',
};

export const Tasks = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { tasks, addTask, updateTask, deleteTask, toggleTask, t } = useApp();
  
  const [isOpen, setIsOpen] = useState(searchParams.get('add') === 'true');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending');
  
  const [form, setForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    reminder: '',
  });

  const filteredTasks = useMemo(() => {
    return tasks
      .filter(task => activeTab === 'pending' ? !task.completed : task.completed)
      .sort((a, b) => {
        if (activeTab === 'pending') {
          // Sort by due date (soonest first), then by priority
          const priorityOrder = { high: 0, medium: 1, low: 2 };
          if (a.dueDate && b.dueDate) {
            return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
          }
          if (a.dueDate && !b.dueDate) return -1;
          if (!a.dueDate && b.dueDate) return 1;
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [tasks, activeTab]);

  const getDueDateLabel = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    if (isPast(date)) return 'Overdue';
    return format(date, 'MMM d');
  };

  const handleSubmit = () => {
    if (!form.title) return;
    
    if (editingId) {
      updateTask(editingId, {
        title: form.title,
        description: form.description || undefined,
        dueDate: form.dueDate || undefined,
        priority: form.priority,
        reminder: form.reminder || undefined,
      });
    } else {
      addTask({
        title: form.title,
        description: form.description || undefined,
        dueDate: form.dueDate || undefined,
        priority: form.priority,
        reminder: form.reminder || undefined,
        completed: false,
      });
    }
    
    resetForm();
  };

  const resetForm = () => {
    setForm({ title: '', description: '', dueDate: '', priority: 'medium', reminder: '' });
    setEditingId(null);
    setIsOpen(false);
    setSearchParams({});
  };

  const handleEdit = (task: typeof tasks[0]) => {
    setForm({
      title: task.title,
      description: task.description || '',
      dueDate: task.dueDate || '',
      priority: task.priority,
      reminder: task.reminder || '',
    });
    setEditingId(task.id);
    setIsOpen(true);
  };

  return (
    <PageContainer title={t('tasks')}>
      <div className="p-4 space-y-4">
        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={v => setActiveTab(v as 'pending' | 'completed')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pending" className="flex items-center gap-2">
              <Circle className="w-4 h-4" />
              {t('pending')} ({tasks.filter(t => !t.completed).length})
            </TabsTrigger>
            <TabsTrigger value="completed" className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {t('completed')} ({tasks.filter(t => t.completed).length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4">
            {filteredTasks.length === 0 ? (
              <EmptyState
                icon={<CheckSquare className="w-16 h-16" />}
                title={t('noData')}
                description={activeTab === 'pending' ? 'All caught up!' : 'Complete some tasks first'}
                action={activeTab === 'pending' && (
                  <Button onClick={() => setIsOpen(true)} className="mt-2">
                    <Plus className="w-4 h-4 mr-2" />
                    {t('addTask')}
                  </Button>
                )}
              />
            ) : (
              <div className="space-y-2">
                {filteredTasks.map((task, index) => (
                  <div
                    key={task.id}
                    className={cn(
                      "bg-card rounded-xl border border-border p-4 animate-slide-up",
                      task.completed && "opacity-60"
                    )}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleTask(task.id)}
                        className={cn(
                          "mt-0.5 transition-colors",
                          task.completed ? "text-success" : "text-muted-foreground hover:text-primary"
                        )}
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className={cn(
                            "font-semibold text-foreground",
                            task.completed && "line-through"
                          )}>
                            {task.title}
                          </h3>
                          <Flag className={cn("w-3 h-3", priorityColors[task.priority])} />
                        </div>
                        {task.description && (
                          <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
                            {task.description}
                          </p>
                        )}
                        {task.dueDate && (
                          <p className={cn(
                            "text-xs mt-1 font-medium",
                            isPast(parseISO(task.dueDate)) && !task.completed
                              ? "text-destructive"
                              : "text-muted-foreground"
                          )}>
                            {getDueDateLabel(task.dueDate)}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground"
                          onClick={() => handleEdit(task)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => deleteTask(task.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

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
                {editingId ? t('edit') : t('addTask')}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div>
                <Label>{t('title')}</Label>
                <Input
                  placeholder="Task title..."
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div>
                <Label>Description (optional)</Label>
                <Textarea
                  placeholder="Add details..."
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>{t('dueDate')}</Label>
                  <Input
                    type="date"
                    value={form.dueDate}
                    onChange={e => setForm({ ...form, dueDate: e.target.value })}
                  />
                </div>
                <div>
                  <Label>{t('priority')}</Label>
                  <Select value={form.priority} onValueChange={v => setForm({ ...form, priority: v as any })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">{t('low')}</SelectItem>
                      <SelectItem value="medium">{t('medium')}</SelectItem>
                      <SelectItem value="high">{t('high')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>{t('reminder')} (optional)</Label>
                <Input
                  type="datetime-local"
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

export default Tasks;
