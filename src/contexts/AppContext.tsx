import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'bn';
type Theme = 'light' | 'dark';

interface Expense {
  id: string;
  amount: number;
  category: string;
  date: string;
  note: string;
  createdAt: string;
}

interface Note {
  id: string;
  title: string;
  content: string;
  type: 'quick' | 'diary';
  date: string;
  createdAt: string;
}

interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  reminder?: string;
  createdAt: string;
}

interface Habit {
  id: string;
  name: string;
  repeat: 'daily' | 'weekly' | 'monthly';
  streak: number;
  lastCompleted?: string;
  completedDates: string[];
  reminder?: string;
  createdAt: string;
}

interface StudySession {
  id: string;
  subject: string;
  startTime: string;
  endTime: string;
  days: string[];
  alarmEnabled: boolean;
  alarmTime: string;
  notes?: string;
  createdAt: string;
}

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  updateExpense: (id: string, expense: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  notes: Note[];
  addNote: (note: Omit<Note, 'id' | 'createdAt'>) => void;
  updateNote: (id: string, note: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  habits: Habit[];
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'streak' | 'completedDates'>) => void;
  updateHabit: (id: string, habit: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitToday: (id: string) => void;
  studySessions: StudySession[];
  addStudySession: (session: Omit<StudySession, 'id' | 'createdAt'>) => void;
  updateStudySession: (id: string, session: Partial<StudySession>) => void;
  deleteStudySession: (id: string) => void;
  categories: string[];
  addCategory: (category: string) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    appName: 'REX',
    dashboard: 'Dashboard',
    expenses: 'Expenses',
    notes: 'Notes',
    tasks: 'Tasks',
    habits: 'Habits',
    reports: 'Reports',
    settings: 'Settings',
    today: 'Today',
    thisMonth: 'This Month',
    pendingTasks: 'Pending Tasks',
    completedHabits: 'Completed Today',
    addExpense: 'Add Expense',
    addNote: 'Add Note',
    addTask: 'Add Task',
    addHabit: 'Add Habit',
    amount: 'Amount',
    category: 'Category',
    date: 'Date',
    note: 'Note',
    title: 'Title',
    content: 'Content',
    priority: 'Priority',
    dueDate: 'Due Date',
    reminder: 'Reminder',
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    pending: 'Pending',
    completed: 'Completed',
    streak: 'Streak',
    days: 'days',
    weekly: 'Weekly',
    monthly: 'Monthly',
    daily: 'Daily',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    search: 'Search',
    noData: 'No data yet',
    quickNote: 'Quick Note',
    diaryEntry: 'Diary Entry',
    totalExpense: 'Total Expense',
    weeklyExpenses: 'Weekly Expenses',
    taskCompletion: 'Task Completion',
    language: 'Language',
    theme: 'Theme',
    light: 'Light',
    dark: 'Dark',
    english: 'English',
    bengali: 'বাংলা',
    studyRoutine: 'Study Routine',
    addSession: 'Add Session',
    subject: 'Subject',
    startTime: 'Start Time',
    endTime: 'End Time',
    alarm: 'Alarm',
    alarmTime: 'Alarm Time',
    selectDays: 'Select Days',
    sunday: 'Sun',
    monday: 'Mon',
    tuesday: 'Tue',
    wednesday: 'Wed',
    thursday: 'Thu',
    friday: 'Fri',
    saturday: 'Sat',
    todaySchedule: "Today's Schedule",
    noSessionsToday: 'No study sessions today',
    upcomingAlarm: 'Upcoming Alarm',
  },
  bn: {
    appName: 'REX',
    dashboard: 'ড্যাশবোর্ড',
    expenses: 'খরচ',
    notes: 'নোট',
    tasks: 'কাজ',
    habits: 'অভ্যাস',
    reports: 'রিপোর্ট',
    settings: 'সেটিংস',
    today: 'আজ',
    thisMonth: 'এই মাস',
    pendingTasks: 'বাকি কাজ',
    completedHabits: 'আজ সম্পন্ন',
    addExpense: 'খরচ যোগ করুন',
    addNote: 'নোট যোগ করুন',
    addTask: 'কাজ যোগ করুন',
    addHabit: 'অভ্যাস যোগ করুন',
    amount: 'পরিমাণ',
    category: 'ক্যাটাগরি',
    date: 'তারিখ',
    note: 'নোট',
    title: 'শিরোনাম',
    content: 'বিষয়বস্তু',
    priority: 'অগ্রাধিকার',
    dueDate: 'শেষ তারিখ',
    reminder: 'রিমাইন্ডার',
    low: 'কম',
    medium: 'মাঝারি',
    high: 'বেশি',
    pending: 'বাকি',
    completed: 'সম্পন্ন',
    streak: 'ধারা',
    days: 'দিন',
    weekly: 'সাপ্তাহিক',
    monthly: 'মাসিক',
    daily: 'দৈনিক',
    save: 'সেভ',
    cancel: 'বাতিল',
    delete: 'মুছুন',
    edit: 'সম্পাদনা',
    search: 'খুঁজুন',
    noData: 'কোনো তথ্য নেই',
    quickNote: 'দ্রুত নোট',
    diaryEntry: 'ডায়েরি',
    totalExpense: 'মোট খরচ',
    weeklyExpenses: 'সাপ্তাহিক খরচ',
    taskCompletion: 'কাজ সম্পন্ন',
    language: 'ভাষা',
    theme: 'থিম',
    light: 'লাইট',
    dark: 'ডার্ক',
    english: 'English',
    bengali: 'বাংলা',
    studyRoutine: 'পড়াশোনার রুটিন',
    addSession: 'সেশন যোগ করুন',
    subject: 'বিষয়',
    startTime: 'শুরুর সময়',
    endTime: 'শেষের সময়',
    alarm: 'অ্যালার্ম',
    alarmTime: 'অ্যালার্মের সময়',
    selectDays: 'দিন নির্বাচন করুন',
    sunday: 'রবি',
    monday: 'সোম',
    tuesday: 'মঙ্গল',
    wednesday: 'বুধ',
    thursday: 'বৃহঃ',
    friday: 'শুক্র',
    saturday: 'শনি',
    todaySchedule: 'আজকের সময়সূচী',
    noSessionsToday: 'আজ কোনো পড়াশোনার সেশন নেই',
    upcomingAlarm: 'আসন্ন অ্যালার্ম',
  },
};

const defaultCategories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health', 'Other'];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>('en');
  const [theme, setThemeState] = useState<Theme>('light');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [categories, setCategories] = useState<string[]>(defaultCategories);

  useEffect(() => {
    const savedLanguage = localStorage.getItem('rex-language') as Language;
    const savedTheme = localStorage.getItem('rex-theme') as Theme;
    const savedExpenses = localStorage.getItem('rex-expenses');
    const savedNotes = localStorage.getItem('rex-notes');
    const savedTasks = localStorage.getItem('rex-tasks');
    const savedHabits = localStorage.getItem('rex-habits');
    const savedStudySessions = localStorage.getItem('rex-study-sessions');
    const savedCategories = localStorage.getItem('rex-categories');

    if (savedLanguage) setLanguageState(savedLanguage);
    if (savedTheme) {
      setThemeState(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }
    if (savedExpenses) setExpenses(JSON.parse(savedExpenses));
    if (savedNotes) setNotes(JSON.parse(savedNotes));
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedHabits) setHabits(JSON.parse(savedHabits));
    if (savedStudySessions) setStudySessions(JSON.parse(savedStudySessions));
    if (savedCategories) setCategories(JSON.parse(savedCategories));
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('rex-language', lang);
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('rex-theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const generateId = () => Math.random().toString(36).substring(2, 15);

  const addExpense = (expense: Omit<Expense, 'id' | 'createdAt'>) => {
    const newExpense = { ...expense, id: generateId(), createdAt: new Date().toISOString() };
    const updated = [...expenses, newExpense];
    setExpenses(updated);
    localStorage.setItem('rex-expenses', JSON.stringify(updated));
  };

  const updateExpense = (id: string, expense: Partial<Expense>) => {
    const updated = expenses.map(e => e.id === id ? { ...e, ...expense } : e);
    setExpenses(updated);
    localStorage.setItem('rex-expenses', JSON.stringify(updated));
  };

  const deleteExpense = (id: string) => {
    const updated = expenses.filter(e => e.id !== id);
    setExpenses(updated);
    localStorage.setItem('rex-expenses', JSON.stringify(updated));
  };

  const addNote = (note: Omit<Note, 'id' | 'createdAt'>) => {
    const newNote = { ...note, id: generateId(), createdAt: new Date().toISOString() };
    const updated = [...notes, newNote];
    setNotes(updated);
    localStorage.setItem('rex-notes', JSON.stringify(updated));
  };

  const updateNote = (id: string, note: Partial<Note>) => {
    const updated = notes.map(n => n.id === id ? { ...n, ...note } : n);
    setNotes(updated);
    localStorage.setItem('rex-notes', JSON.stringify(updated));
  };

  const deleteNote = (id: string) => {
    const updated = notes.filter(n => n.id !== id);
    setNotes(updated);
    localStorage.setItem('rex-notes', JSON.stringify(updated));
  };

  const addTask = (task: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask = { ...task, id: generateId(), createdAt: new Date().toISOString() };
    const updated = [...tasks, newTask];
    setTasks(updated);
    localStorage.setItem('rex-tasks', JSON.stringify(updated));
  };

  const updateTask = (id: string, task: Partial<Task>) => {
    const updated = tasks.map(t => t.id === id ? { ...t, ...task } : t);
    setTasks(updated);
    localStorage.setItem('rex-tasks', JSON.stringify(updated));
  };

  const deleteTask = (id: string) => {
    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
    localStorage.setItem('rex-tasks', JSON.stringify(updated));
  };

  const toggleTask = (id: string) => {
    const updated = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(updated);
    localStorage.setItem('rex-tasks', JSON.stringify(updated));
  };

  const addHabit = (habit: Omit<Habit, 'id' | 'createdAt' | 'streak' | 'completedDates'>) => {
    const newHabit = { ...habit, id: generateId(), createdAt: new Date().toISOString(), streak: 0, completedDates: [] };
    const updated = [...habits, newHabit];
    setHabits(updated);
    localStorage.setItem('rex-habits', JSON.stringify(updated));
  };

  const updateHabit = (id: string, habit: Partial<Habit>) => {
    const updated = habits.map(h => h.id === id ? { ...h, ...habit } : h);
    setHabits(updated);
    localStorage.setItem('rex-habits', JSON.stringify(updated));
  };

  const deleteHabit = (id: string) => {
    const updated = habits.filter(h => h.id !== id);
    setHabits(updated);
    localStorage.setItem('rex-habits', JSON.stringify(updated));
  };

  const toggleHabitToday = (id: string) => {
    const today = new Date().toISOString().split('T')[0];
    const updated = habits.map(h => {
      if (h.id !== id) return h;
      const isCompletedToday = h.completedDates.includes(today);
      if (isCompletedToday) {
        return {
          ...h,
          completedDates: h.completedDates.filter(d => d !== today),
          streak: Math.max(0, h.streak - 1),
          lastCompleted: h.completedDates.filter(d => d !== today).pop(),
        };
      } else {
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        const wasCompletedYesterday = h.completedDates.includes(yesterday);
        return {
          ...h,
          completedDates: [...h.completedDates, today],
          streak: wasCompletedYesterday ? h.streak + 1 : 1,
          lastCompleted: today,
        };
      }
    });
    setHabits(updated);
    localStorage.setItem('rex-habits', JSON.stringify(updated));
  };

  const addCategory = (category: string) => {
    if (!categories.includes(category)) {
      const updated = [...categories, category];
      setCategories(updated);
      localStorage.setItem('rex-categories', JSON.stringify(updated));
    }
  };

  const addStudySession = (session: Omit<StudySession, 'id' | 'createdAt'>) => {
    const newSession = { ...session, id: generateId(), createdAt: new Date().toISOString() };
    const updated = [...studySessions, newSession];
    setStudySessions(updated);
    localStorage.setItem('rex-study-sessions', JSON.stringify(updated));
  };

  const updateStudySession = (id: string, session: Partial<StudySession>) => {
    const updated = studySessions.map(s => s.id === id ? { ...s, ...session } : s);
    setStudySessions(updated);
    localStorage.setItem('rex-study-sessions', JSON.stringify(updated));
  };

  const deleteStudySession = (id: string) => {
    const updated = studySessions.filter(s => s.id !== id);
    setStudySessions(updated);
    localStorage.setItem('rex-study-sessions', JSON.stringify(updated));
  };

  const t = (key: string) => translations[language][key] || key;

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        theme,
        setTheme,
        expenses,
        addExpense,
        updateExpense,
        deleteExpense,
        notes,
        addNote,
        updateNote,
        deleteNote,
        tasks,
        addTask,
        updateTask,
        deleteTask,
        toggleTask,
        habits,
        addHabit,
        updateHabit,
        deleteHabit,
        toggleHabitToday,
        studySessions,
        addStudySession,
        updateStudySession,
        deleteStudySession,
        categories,
        addCategory,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
