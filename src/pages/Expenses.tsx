import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { format, startOfMonth, endOfMonth, parseISO } from 'date-fns';
import { Plus, Wallet, Trash2, Edit2, ChevronLeft, ChevronRight } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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

export const Expenses = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { expenses, addExpense, updateExpense, deleteExpense, categories, addCategory, t } = useApp();
  
  const [isOpen, setIsOpen] = useState(searchParams.get('add') === 'true');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [newCategory, setNewCategory] = useState('');
  
  const [form, setForm] = useState({
    amount: '',
    category: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    note: '',
  });

  const filteredExpenses = useMemo(() => {
    const monthStart = startOfMonth(selectedMonth);
    const monthEnd = endOfMonth(selectedMonth);
    
    return expenses
      .filter(e => {
        const date = parseISO(e.date);
        return date >= monthStart && date <= monthEnd;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, selectedMonth]);

  const monthTotal = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const handleSubmit = () => {
    if (!form.amount || !form.category) return;
    
    if (editingId) {
      updateExpense(editingId, {
        amount: parseFloat(form.amount),
        category: form.category,
        date: form.date,
        note: form.note,
      });
    } else {
      addExpense({
        amount: parseFloat(form.amount),
        category: form.category,
        date: form.date,
        note: form.note,
      });
    }
    
    resetForm();
  };

  const resetForm = () => {
    setForm({ amount: '', category: '', date: format(new Date(), 'yyyy-MM-dd'), note: '' });
    setEditingId(null);
    setIsOpen(false);
    setSearchParams({});
  };

  const handleEdit = (expense: typeof expenses[0]) => {
    setForm({
      amount: expense.amount.toString(),
      category: expense.category,
      date: expense.date,
      note: expense.note,
    });
    setEditingId(expense.id);
    setIsOpen(true);
  };

  const handleAddCategory = () => {
    if (newCategory.trim()) {
      addCategory(newCategory.trim());
      setForm({ ...form, category: newCategory.trim() });
      setNewCategory('');
    }
  };

  const navigateMonth = (direction: number) => {
    setSelectedMonth(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + direction);
      return newDate;
    });
  };

  return (
    <PageContainer title={t('expenses')}>
      <div className="p-4 space-y-4">
        {/* Month Selector */}
        <div className="flex items-center justify-between bg-card rounded-xl border border-border p-3">
          <Button variant="ghost" size="icon" onClick={() => navigateMonth(-1)}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="text-center">
            <p className="font-semibold text-foreground">
              {format(selectedMonth, 'MMMM yyyy')}
            </p>
            <p className="text-sm text-muted-foreground">
              {t('totalExpense')}: ৳{monthTotal.toLocaleString()}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={() => navigateMonth(1)}>
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>

        {/* Expense List */}
        {filteredExpenses.length === 0 ? (
          <EmptyState
            icon={<Wallet className="w-16 h-16" />}
            title={t('noData')}
            description="Start tracking your expenses"
            action={
              <Button onClick={() => setIsOpen(true)} className="mt-2">
                <Plus className="w-4 h-4 mr-2" />
                {t('addExpense')}
              </Button>
            }
          />
        ) : (
          <div className="space-y-2">
            {filteredExpenses.map((expense, index) => (
              <div
                key={expense.id}
                className="bg-card rounded-xl border border-border p-4 animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-foreground">
                        ৳{expense.amount.toLocaleString()}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                        {expense.category}
                      </span>
                    </div>
                    {expense.note && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                        {expense.note}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(parseISO(expense.date), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground"
                      onClick={() => handleEdit(expense)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => deleteExpense(expense.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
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
                {editingId ? t('edit') : t('addExpense')}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div>
                <Label>{t('amount')}</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                  className="text-lg"
                />
              </div>
              <div>
                <Label>{t('category')}</Label>
                <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('category')} />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex gap-2 mt-2">
                  <Input
                    placeholder="New category"
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value)}
                    className="flex-1"
                  />
                  <Button variant="outline" size="sm" onClick={handleAddCategory}>
                    Add
                  </Button>
                </div>
              </div>
              <div>
                <Label>{t('date')}</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div>
                <Label>{t('note')}</Label>
                <Textarea
                  placeholder="Optional note..."
                  value={form.note}
                  onChange={e => setForm({ ...form, note: e.target.value })}
                  rows={2}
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

export default Expenses;
