import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { Plus, FileText, Trash2, Edit2, Search, BookOpen } from 'lucide-react';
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
import { useApp } from '@/contexts/AppContext';
import { cn } from '@/lib/utils';

export const Notes = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { notes, addNote, updateNote, deleteNote, t } = useApp();
  
  const [isOpen, setIsOpen] = useState(searchParams.get('add') === 'true');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'quick' | 'diary'>('quick');
  
  const [form, setForm] = useState({
    title: '',
    content: '',
    type: 'quick' as 'quick' | 'diary',
    date: format(new Date(), 'yyyy-MM-dd'),
  });

  const filteredNotes = useMemo(() => {
    return notes
      .filter(n => {
        const matchesType = n.type === activeTab;
        const matchesSearch = searchQuery
          ? n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            n.content.toLowerCase().includes(searchQuery.toLowerCase())
          : true;
        return matchesType && matchesSearch;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [notes, activeTab, searchQuery]);

  const handleSubmit = () => {
    if (!form.title || !form.content) return;
    
    if (editingId) {
      updateNote(editingId, {
        title: form.title,
        content: form.content,
        type: form.type,
        date: form.date,
      });
    } else {
      addNote({
        title: form.title,
        content: form.content,
        type: form.type,
        date: form.date,
      });
    }
    
    resetForm();
  };

  const resetForm = () => {
    setForm({ title: '', content: '', type: 'quick', date: format(new Date(), 'yyyy-MM-dd') });
    setEditingId(null);
    setIsOpen(false);
    setSearchParams({});
  };

  const handleEdit = (note: typeof notes[0]) => {
    setForm({
      title: note.title,
      content: note.content,
      type: note.type,
      date: note.date,
    });
    setEditingId(note.id);
    setIsOpen(true);
  };

  const openNewNote = (type: 'quick' | 'diary') => {
    setForm({ ...form, type });
    setIsOpen(true);
  };

  return (
    <PageContainer title={t('notes')}>
      <div className="p-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={t('search')}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={v => setActiveTab(v as 'quick' | 'diary')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="quick" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              {t('quickNote')}
            </TabsTrigger>
            <TabsTrigger value="diary" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              {t('diaryEntry')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4">
            {filteredNotes.length === 0 ? (
              <EmptyState
                icon={activeTab === 'quick' ? <FileText className="w-16 h-16" /> : <BookOpen className="w-16 h-16" />}
                title={t('noData')}
                description={activeTab === 'quick' ? 'Capture quick thoughts' : 'Write your daily diary'}
                action={
                  <Button onClick={() => openNewNote(activeTab)} className="mt-2">
                    <Plus className="w-4 h-4 mr-2" />
                    {activeTab === 'quick' ? t('quickNote') : t('diaryEntry')}
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3">
                {filteredNotes.map((note, index) => (
                  <div
                    key={note.id}
                    className={cn(
                      "bg-card rounded-xl border border-border p-4 animate-slide-up",
                      note.type === 'diary' && "border-l-4 border-l-accent"
                    )}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground truncate">
                          {note.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {note.content}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {format(parseISO(note.date), 'MMM d, yyyy')}
                        </p>
                      </div>
                      <div className="flex gap-1 ml-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground"
                          onClick={() => handleEdit(note)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => deleteNote(note.id)}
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
          onClick={() => openNewNote(activeTab)}
          className="fixed bottom-24 right-4 h-14 w-14 rounded-full shadow-lg gradient-accent"
        >
          <Plus className="w-6 h-6" />
        </Button>

        {/* Add/Edit Dialog */}
        <Dialog open={isOpen} onOpenChange={(open) => !open && resetForm()}>
          <DialogContent className="max-w-[350px] rounded-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingId ? t('edit') : form.type === 'quick' ? t('quickNote') : t('diaryEntry')}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div>
                <Label>{t('title')}</Label>
                <Input
                  placeholder="Note title..."
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div>
                <Label>{t('content')}</Label>
                <Textarea
                  placeholder="Write something..."
                  value={form.content}
                  onChange={e => setForm({ ...form, content: e.target.value })}
                  rows={form.type === 'diary' ? 8 : 4}
                />
              </div>
              <div>
                <Label>{t('date')}</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={resetForm} className="flex-1">
                  {t('cancel')}
                </Button>
                <Button onClick={handleSubmit} className="flex-1 gradient-accent">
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

export default Notes;
