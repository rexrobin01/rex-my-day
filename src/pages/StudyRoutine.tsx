import { useState, useEffect } from 'react';
import { Plus, Clock, Bell, BellOff, Trash2, Edit2, BookOpen } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { toast } from 'sonner';

const dayKeys = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
const dayValues = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const StudyRoutine = () => {
  const { t, studySessions, addStudySession, updateStudySession, deleteStudySession } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<string | null>(null);
  const [subject, setSubject] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [alarmEnabled, setAlarmEnabled] = useState(true);
  const [alarmTime, setAlarmTime] = useState('08:55');
  const [notes, setNotes] = useState('');

  const today = new Date();
  const todayDayIndex = today.getDay();
  const todayDay = dayValues[todayDayIndex];

  const todaySessions = studySessions
    .filter(session => session.days.includes(todayDay))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const upcomingAlarm = todaySessions
    .filter(session => session.alarmEnabled)
    .find(session => {
      const now = new Date();
      const [hours, minutes] = session.alarmTime.split(':').map(Number);
      const alarmDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
      return alarmDate > now;
    });

  useEffect(() => {
    if (!('Notification' in window)) return;
    
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const checkAlarms = setInterval(() => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      todaySessions.forEach(session => {
        if (session.alarmEnabled && session.alarmTime === currentTime) {
          if (Notification.permission === 'granted') {
            new Notification(`📚 Study Time: ${session.subject}`, {
              body: `Your study session starts at ${session.startTime}`,
              icon: '/favicon.ico',
            });
          }
          toast.info(`📚 Study Time: ${session.subject}`, {
            description: `Your session starts at ${session.startTime}`,
          });
        }
      });
    }, 60000);

    return () => clearInterval(checkAlarms);
  }, [todaySessions]);

  const resetForm = () => {
    setSubject('');
    setStartTime('09:00');
    setEndTime('10:00');
    setSelectedDays([]);
    setAlarmEnabled(true);
    setAlarmTime('08:55');
    setNotes('');
    setEditingSession(null);
  };

  const handleSubmit = () => {
    if (!subject.trim()) {
      toast.error('Please enter a subject');
      return;
    }
    if (selectedDays.length === 0) {
      toast.error('Please select at least one day');
      return;
    }

    const sessionData = {
      subject: subject.trim(),
      startTime,
      endTime,
      days: selectedDays,
      alarmEnabled,
      alarmTime,
      notes: notes.trim(),
    };

    if (editingSession) {
      updateStudySession(editingSession, sessionData);
      toast.success('Session updated');
    } else {
      addStudySession(sessionData);
      toast.success('Session added');
    }

    resetForm();
    setIsDialogOpen(false);
  };

  const handleEdit = (session: typeof studySessions[0]) => {
    setEditingSession(session.id);
    setSubject(session.subject);
    setStartTime(session.startTime);
    setEndTime(session.endTime);
    setSelectedDays(session.days);
    setAlarmEnabled(session.alarmEnabled);
    setAlarmTime(session.alarmTime);
    setNotes(session.notes || '');
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteStudySession(id);
    toast.success('Session deleted');
  };

  const toggleDay = (day: string) => {
    setSelectedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  return (
    <PageContainer title={t('studyRoutine')}>
      <div className="space-y-6">
        {/* Today's Schedule */}
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              {t('todaySchedule')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {todaySessions.length === 0 ? (
              <p className="text-muted-foreground text-sm">{t('noSessionsToday')}</p>
            ) : (
              <div className="space-y-2">
                {todaySessions.map(session => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-background border"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-1 h-10 bg-primary rounded-full" />
                      <div>
                        <p className="font-medium">{session.subject}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatTime(session.startTime)} - {formatTime(session.endTime)}
                        </p>
                      </div>
                    </div>
                    {session.alarmEnabled && (
                      <Bell className="w-4 h-4 text-amber-500" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Alarm */}
        {upcomingAlarm && (
          <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-transparent">
            <CardContent className="py-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-amber-500/20">
                  <Bell className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('upcomingAlarm')}</p>
                  <p className="font-medium">
                    {upcomingAlarm.subject} - {formatTime(upcomingAlarm.alarmTime)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* All Sessions */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{t('studyRoutine')}</h2>
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1">
                  <Plus className="w-4 h-4" />
                  {t('addSession')}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingSession ? t('edit') : t('addSession')}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div>
                    <Label htmlFor="subject">{t('subject')}</Label>
                    <Input
                      id="subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g., Mathematics, Physics..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="startTime">{t('startTime')}</Label>
                      <Input
                        id="startTime"
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="endTime">{t('endTime')}</Label>
                      <Input
                        id="endTime"
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>{t('selectDays')}</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {dayValues.map((day, index) => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleDay(day)}
                          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                            selectedDays.includes(day)
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground hover:bg-muted/80'
                          }`}
                        >
                          {t(dayKeys[index])}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="alarm" className="flex items-center gap-2">
                      <Bell className="w-4 h-4" />
                      {t('alarm')}
                    </Label>
                    <Switch
                      id="alarm"
                      checked={alarmEnabled}
                      onCheckedChange={setAlarmEnabled}
                    />
                  </div>

                  {alarmEnabled && (
                    <div>
                      <Label htmlFor="alarmTime">{t('alarmTime')}</Label>
                      <Input
                        id="alarmTime"
                        type="time"
                        value={alarmTime}
                        onChange={(e) => setAlarmTime(e.target.value)}
                      />
                    </div>
                  )}

                  <div>
                    <Label htmlFor="notes">{t('note')}</Label>
                    <Input
                      id="notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Optional notes..."
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        resetForm();
                        setIsDialogOpen(false);
                      }}
                    >
                      {t('cancel')}
                    </Button>
                    <Button className="flex-1" onClick={handleSubmit}>
                      {t('save')}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {studySessions.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="w-12 h-12" />}
              title={t('noData')}
              description="Add your first study session to get started"
            />
          ) : (
            <div className="space-y-3">
              {studySessions.map(session => (
                <Card key={session.id} className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{session.subject}</h3>
                          {session.alarmEnabled ? (
                            <Bell className="w-4 h-4 text-amber-500" />
                          ) : (
                            <BellOff className="w-4 h-4 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                          <Clock className="w-4 h-4" />
                          {formatTime(session.startTime)} - {formatTime(session.endTime)}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {session.days.map(day => (
                            <span
                              key={day}
                              className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary"
                            >
                              {day}
                            </span>
                          ))}
                        </div>
                        {session.notes && (
                          <p className="text-sm text-muted-foreground mt-2">{session.notes}</p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEdit(session)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => handleDelete(session.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
};

export default StudyRoutine;
