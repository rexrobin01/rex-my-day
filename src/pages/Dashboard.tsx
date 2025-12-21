import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isToday } from 'date-fns';
import { Wallet, FileText, CheckSquare, Target, TrendingUp, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';
import { PageContainer } from '@/components/layout/PageContainer';
import { StatCard } from '@/components/ui/stat-card';
import { QuickAction } from '@/components/ui/quick-action';
import { useApp } from '@/contexts/AppContext';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { expenses, tasks, habits, t } = useApp();
  const today = new Date();

  const stats = useMemo(() => {
    const todayStr = format(today, 'yyyy-MM-dd');
    const monthStart = startOfMonth(today);
    const monthEnd = endOfMonth(today);
    const weekStart = startOfWeek(today, { weekStartsOn: 0 });
    const weekEnd = endOfWeek(today, { weekStartsOn: 0 });

    const todayExpenses = expenses
      .filter(e => e.date === todayStr)
      .reduce((sum, e) => sum + e.amount, 0);

    const monthExpenses = expenses
      .filter(e => {
        const date = new Date(e.date);
        return date >= monthStart && date <= monthEnd;
      })
      .reduce((sum, e) => sum + e.amount, 0);

    const pendingTasks = tasks.filter(t => !t.completed).length;

    const completedHabitsToday = habits.filter(h => 
      h.completedDates.includes(todayStr)
    ).length;

    // Weekly expenses for chart
    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
    const weeklyData = weekDays.map(day => {
      const dayStr = format(day, 'yyyy-MM-dd');
      const dayExpenses = expenses
        .filter(e => e.date === dayStr)
        .reduce((sum, e) => sum + e.amount, 0);
      return {
        day: format(day, 'EEE'),
        amount: dayExpenses,
        isToday: isToday(day),
      };
    });

    return { todayExpenses, monthExpenses, pendingTasks, completedHabitsToday, weeklyData };
  }, [expenses, tasks, habits, today]);

  return (
    <PageContainer>
      <div className="p-4 space-y-6">
        {/* Date Header */}
        <div className="flex items-center gap-3 animate-slide-up">
          <div className="p-3 rounded-xl bg-primary/10">
            <Calendar className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{t('today')}</p>
            <p className="text-lg font-bold text-foreground">
              {format(today, 'EEEE, MMMM d, yyyy')}
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={<Wallet className="w-5 h-5" />}
            label={t('today')}
            value={`৳${stats.todayExpenses.toLocaleString()}`}
            variant="primary"
          />
          <StatCard
            icon={<TrendingUp className="w-5 h-5" />}
            label={t('thisMonth')}
            value={`৳${stats.monthExpenses.toLocaleString()}`}
            variant="accent"
          />
          <StatCard
            icon={<CheckSquare className="w-5 h-5" />}
            label={t('pendingTasks')}
            value={stats.pendingTasks}
            variant="default"
          />
          <StatCard
            icon={<Target className="w-5 h-5" />}
            label={t('completedHabits')}
            value={`${stats.completedHabitsToday}/${habits.length}`}
            variant="success"
          />
        </div>

        {/* Weekly Chart */}
        <div className="bg-card rounded-xl border border-border p-4 animate-fade-in">
          <h3 className="text-sm font-semibold text-foreground mb-4">
            {t('weeklyExpenses')}
          </h3>
          <div className="h-[140px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.weeklyData} barCategoryGap="20%">
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                />
                <YAxis hide />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                  {stats.weeklyData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.isToday ? 'hsl(var(--primary))' : 'hsl(var(--muted))'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3">
            Quick Actions
          </h3>
          <div className="grid grid-cols-3 gap-3">
            <QuickAction
              icon={<Wallet className="w-6 h-6" />}
              label={t('addExpense')}
              onClick={() => navigate('/expenses?add=true')}
              variant="primary"
            />
            <QuickAction
              icon={<FileText className="w-6 h-6" />}
              label={t('addNote')}
              onClick={() => navigate('/notes?add=true')}
              variant="accent"
            />
            <QuickAction
              icon={<CheckSquare className="w-6 h-6" />}
              label={t('addTask')}
              onClick={() => navigate('/tasks?add=true')}
            />
          </div>
        </div>
      </div>
    </PageContainer>
  );
};

export default Dashboard;
