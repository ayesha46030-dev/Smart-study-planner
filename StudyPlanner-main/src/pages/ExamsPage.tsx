import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import { Plus, CalendarDays, Clock, MapPin, CreditCard as Edit3, Trash2, AlertTriangle } from 'lucide-react';
import type { Exam, Subject } from '../types';

export default function ExamsPage() {
  const { userId } = useAuth();
  const { addToast } = useToast();
  const [exams, setExams] = useState<Exam[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!userId) return;
    loadExams();
    loadSubjects();
  }, [userId]);

  async function loadExams() {
    const { data } = await supabase
      .from('exams')
      .select('*, subject:subjects(*)')
      .eq('user_id', userId)
      .order('date', { ascending: true });
    setExams(data || []);
    setLoading(false);
  }

  async function loadSubjects() {
    const { data } = await supabase.from('subjects').select('*').eq('user_id', userId);
    setSubjects(data || []);
  }

  function openCreate() {
    setEditingExam(null);
    setTitle(''); setDate(''); setTime(''); setLocation(''); setNotes(''); setSubjectId('');
    setShowModal(true);
  }

  function openEdit(exam: Exam) {
    setEditingExam(exam);
    setTitle(exam.title); setDate(exam.date); setTime(exam.time); setLocation(exam.location); setNotes(exam.notes); setSubjectId(exam.subject_id || '');
    setShowModal(true);
  }

  async function handleSave() {
    if (!title.trim() || !date) { addToast('Please fill in title and date', 'error'); return; }
    setSaving(true);

    if (editingExam) {
      const { error } = await supabase
        .from('exams')
        .update({ title, date, time, location, notes, subject_id: subjectId || null })
        .eq('id', editingExam.id);
      if (error) addToast('Failed to update exam', 'error');
      else addToast('Exam updated!', 'success');
    } else {
      const { error } = await supabase
        .from('exams')
        .insert({ user_id: userId, title, date, time, location, notes, subject_id: subjectId || null });
      if (error) addToast('Failed to create exam', 'error');
      else addToast('Exam scheduled!', 'success');
    }

    setSaving(false);
    setShowModal(false);
    loadExams();
  }

  async function deleteExam(id: string) {
    const { error } = await supabase.from('exams').delete().eq('id', id);
    if (!error) { addToast('Exam deleted', 'info'); loadExams(); }
  }

  function getDaysLeft(dateStr: string) {
    return Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  }

  const upcoming = exams.filter(e => getDaysLeft(e.date) >= 0);
  const past = exams.filter(e => getDaysLeft(e.date) < 0);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Exam Schedule</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{upcoming.length} upcoming exams</p>
        </div>
        <Button onClick={openCreate} size="sm"><Plus size={16} /> Add Exam</Button>
      </div>

      {upcoming.length === 0 ? (
        <EmptyState
          icon={<CalendarDays size={28} />}
          title="No exams scheduled"
          description="Add your upcoming exams to stay prepared."
          action={<Button onClick={openCreate} size="sm"><Plus size={14} /> Add Exam</Button>}
        />
      ) : (
        <div className="space-y-3">
          {upcoming.map(exam => {
            const daysLeft = getDaysLeft(exam.date);
            const urgent = daysLeft <= 3;
            const veryUrgent = daysLeft <= 1;

            return (
              <Card key={exam.id} hover className={`relative group ${veryUrgent ? 'border-red-200 dark:border-red-800 bg-red-50/30 dark:bg-red-900/10' : urgent ? 'border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-900/10' : ''}`}>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Date badge */}
                  <div className={`shrink-0 w-16 h-16 rounded-xl flex flex-col items-center justify-center ${veryUrgent ? 'bg-red-100 dark:bg-red-900/30' : urgent ? 'bg-amber-100 dark:bg-amber-900/30' : 'bg-blue-50 dark:bg-blue-900/20'}`}>
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      {new Date(exam.date).toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    <span className={`text-xl font-bold ${veryUrgent ? 'text-red-600 dark:text-red-400' : urgent ? 'text-amber-600 dark:text-amber-400' : 'text-gray-900 dark:text-white'}`}>
                      {new Date(exam.date).getDate()}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">{exam.title}</h3>
                      {veryUrgent && <AlertTriangle size={14} className="text-red-500 shrink-0" />}
                    </div>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      {exam.subject && (
                        <span className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: exam.subject.color }} />
                          {exam.subject.name}
                        </span>
                      )}
                      {exam.time && (
                        <span className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                          <Clock size={12} /> {exam.time}
                        </span>
                      )}
                      {exam.location && (
                        <span className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                          <MapPin size={12} /> {exam.location}
                        </span>
                      )}
                    </div>
                    {exam.notes && <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{exam.notes}</p>}
                  </div>

                  {/* Countdown */}
                  <div className="flex items-center gap-3">
                    <div className={`text-center px-4 py-2 rounded-xl ${veryUrgent ? 'bg-red-100 dark:bg-red-900/30' : urgent ? 'bg-amber-100 dark:bg-amber-900/30' : 'bg-gray-100 dark:bg-gray-800'}`}>
                      <span className={`text-2xl font-bold ${veryUrgent ? 'text-red-600 dark:text-red-400' : urgent ? 'text-amber-600 dark:text-amber-400' : 'text-gray-900 dark:text-white'}`}>
                        {daysLeft}
                      </span>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wide">days left</p>
                    </div>
                    <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(exam)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                        <Edit3 size={14} className="text-gray-400" />
                      </button>
                      <button onClick={() => deleteExam(exam.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                        <Trash2 size={14} className="text-gray-400 hover:text-red-500" />
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Past exams */}
      {past.length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">Past Exams</h2>
          <div className="space-y-2">
            {past.map(exam => (
              <div key={exam.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/30 opacity-60">
                <CalendarDays size={16} className="text-gray-400" />
                <span className="text-sm text-gray-600 dark:text-gray-400 flex-1">{exam.title}</span>
                <span className="text-xs text-gray-400">{new Date(exam.date).toLocaleDateString()}</span>
                <button onClick={() => deleteExam(exam.id)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                  <Trash2 size={12} className="text-gray-400" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editingExam ? 'Edit Exam' : 'New Exam'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Title</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Calculus Midterm"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Date</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Time</label>
              <input
                type="text"
                value={time}
                onChange={e => setTime(e.target.value)}
                placeholder="e.g. 9:00 AM"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Location</label>
              <input
                type="text"
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="e.g. Room 204"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Subject</label>
              <select
                value={subjectId}
                onChange={e => setSubjectId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="">No subject</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Notes</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Any additional notes..."
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} loading={saving} className="flex-1">
              {editingExam ? 'Save Changes' : 'Schedule Exam'}
            </Button>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
