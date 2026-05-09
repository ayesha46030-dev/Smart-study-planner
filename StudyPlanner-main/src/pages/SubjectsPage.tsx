import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import CircularProgress from '../components/ui/CircularProgress';
import EmptyState from '../components/ui/EmptyState';
import { Plus, BookOpen, CreditCard as Edit3, Trash2, CheckSquare } from 'lucide-react';
import type { Subject, Task } from '../types';
import { SUBJECT_COLORS, SUBJECT_ICONS } from '../utils/constants';

export default function SubjectsPage() {
  const { userId } = useAuth();
  const { addToast } = useToast();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const [name, setName] = useState('');
  const [color, setColor] = useState(SUBJECT_COLORS[0]);
  const [icon, setIcon] = useState(SUBJECT_ICONS[0]);
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!userId) return;
    loadSubjects();
    loadTasks();
  }, [userId]);

  async function loadSubjects() {
    const { data } = await supabase.from('subjects').select('*').eq('user_id', userId).order('created_at', { ascending: true });
    setSubjects(data || []);
    setLoading(false);
  }

  async function loadTasks() {
    const { data } = await supabase.from('tasks').select('*').eq('user_id', userId);
    setTasks(data || []);
  }

  function openCreate() {
    setEditingSubject(null);
    setName(''); setColor(SUBJECT_COLORS[0]); setIcon(SUBJECT_ICONS[0]); setDescription('');
    setShowModal(true);
  }

  function openEdit(subject: Subject) {
    setEditingSubject(subject);
    setName(subject.name); setColor(subject.color); setIcon(subject.icon); setDescription(subject.description);
    setShowModal(true);
  }

  async function handleSave() {
    if (!name.trim()) { addToast('Please enter a subject name', 'error'); return; }
    setSaving(true);

    if (editingSubject) {
      const { error } = await supabase
        .from('subjects')
        .update({ name, color, icon, description })
        .eq('id', editingSubject.id);
      if (error) addToast('Failed to update subject', 'error');
      else addToast('Subject updated!', 'success');
    } else {
      const { error } = await supabase
        .from('subjects')
        .insert({ user_id: userId, name, color, icon, description });
      if (error) addToast('Failed to create subject', 'error');
      else addToast('Subject added!', 'success');
    }

    setSaving(false);
    setShowModal(false);
    loadSubjects();
  }

  async function deleteSubject(id: string) {
    const { error } = await supabase.from('subjects').delete().eq('id', id);
    if (!error) { addToast('Subject deleted', 'info'); loadSubjects(); loadTasks(); }
    else addToast('Cannot delete subject with existing tasks', 'error');
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Subjects</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{subjects.length} subjects tracked</p>
        </div>
        <Button onClick={openCreate} size="sm"><Plus size={16} /> Add Subject</Button>
      </div>

      {subjects.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={28} />}
          title="No subjects yet"
          description="Add your courses to start tracking progress."
          action={<Button onClick={openCreate} size="sm"><Plus size={14} /> Add Subject</Button>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map(subject => {
            const subTasks = tasks.filter(t => t.subject_id === subject.id);
            const completed = subTasks.filter(t => t.completed).length;
            const total = subTasks.length;
            const pct = total > 0 ? (completed / total) * 100 : 0;

            return (
              <Card key={subject.id} hover className="relative group">
                <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(subject)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                    <Edit3 size={14} className="text-gray-400" />
                  </button>
                  <button onClick={() => deleteSubject(subject.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                    <Trash2 size={14} className="text-gray-400 hover:text-red-500" />
                  </button>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: subject.color + '20' }}>
                    <BookOpen size={22} style={{ color: subject.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">{subject.name}</h3>
                    {subject.description && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{subject.description}</p>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <CircularProgress value={pct} size={50} strokeWidth={5} color={subject.color} />
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                      <CheckSquare size={12} />
                      {completed} of {total} tasks done
                    </div>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                      {total === 0 ? 'No tasks yet' : pct === 100 ? 'All done!' : `${Math.round(pct)}% complete`}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editingSubject ? 'Edit Subject' : 'New Subject'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Mathematics"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Optional description..."
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Color</label>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-lg transition-all ${color === c ? 'ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-gray-800 scale-110' : 'hover:scale-105'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} loading={saving} className="flex-1">
              {editingSubject ? 'Save Changes' : 'Add Subject'}
            </Button>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
