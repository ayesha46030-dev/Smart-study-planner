import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import CircularProgress from '../components/ui/CircularProgress';
import { Play, Pause, RotateCcw, Coffee, BookOpen, CheckCircle2 } from 'lucide-react';
import type { Subject, StudySession } from '../types';

const MODES = [
  { label: 'Focus', minutes: 25, icon: BookOpen, color: 'from-blue-500 to-cyan-400' },
  { label: 'Short Break', minutes: 5, icon: Coffee, color: 'from-emerald-500 to-teal-400' },
  { label: 'Long Break', minutes: 15, icon: Coffee, color: 'from-amber-500 to-orange-400' },
];

export default function TimerPage() {
  const { userId } = useAuth();
  const { addToast } = useToast();
  const [modeIndex, setModeIndex] = useState(0);
  const [subjectId, setSubjectId] = useState('');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [timeLeft, setTimeLeft] = useState(MODES[0].minutes * 60);
  const [running, setRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const mode = MODES[modeIndex];
  const totalTime = mode.minutes * 60;
  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  useEffect(() => {
    if (!userId) return;
    supabase.from('subjects').select('*').eq('user_id', userId).then(({ data }) => setSubjects(data || []));
    supabase.from('study_sessions').select('*').eq('user_id', userId).order('completed_at', { ascending: false }).limit(10).then(({ data }) => setSessions(data || []));
  }, [userId]);

  const tick = useCallback(() => {
    setTimeLeft(prev => {
      if (prev <= 1) {
        setRunning(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (modeIndex === 0) {
          setCompletedSessions(c => c + 1);
          saveSession();
        }
        addToast(modeIndex === 0 ? 'Focus session complete! Take a break.' : 'Break is over! Time to focus.', 'success');
        return 0;
      }
      return prev - 1;
    });
  }, [modeIndex]);

  async function saveSession() {
    if (!userId) return;
    await supabase.from('study_sessions').insert({
      user_id: userId,
      subject_id: subjectId || null,
      duration: mode.minutes,
    });
    supabase.from('study_sessions').select('*').eq('user_id', userId).order('completed_at', { ascending: false }).limit(10)
      .then(({ data }) => setSessions(data || []));
  }

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(tick, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, tick]);

  function switchMode(i: number) {
    setModeIndex(i);
    setTimeLeft(MODES[i].minutes * 60);
    setRunning(false);
  }

  function reset() {
    setTimeLeft(mode.minutes * 60);
    setRunning(false);
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const todayMinutes = sessions
    .filter(s => new Date(s.completed_at).toDateString() === new Date().toDateString())
    .reduce((sum, s) => sum + s.duration, 0);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Study Timer</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Stay focused with Pomodoro sessions.</p>
      </div>

      {/* Mode selector */}
      <div className="flex gap-2">
        {MODES.map((m, i) => (
          <button
            key={i}
            onClick={() => switchMode(i)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
              modeIndex === i
                ? 'bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white'
                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <m.icon size={16} />
            {m.label}
          </button>
        ))}
      </div>

      {/* Timer */}
      <Card className="text-center py-12">
        <div className="flex justify-center mb-8">
          <div className="relative">
            <CircularProgress value={progress} size={220} strokeWidth={8} color={modeIndex === 0 ? '#3B82F6' : modeIndex === 1 ? '#10B981' : '#F59E0B'} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-bold text-gray-900 dark:text-white tabular-nums tracking-tight">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400 mt-1">{mode.label}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 mb-6">
          <Button
            onClick={() => setRunning(!running)}
            className={`bg-gradient-to-r ${mode.color} text-white shadow-lg`}
            size="lg"
          >
            {running ? <><Pause size={18} /> Pause</> : <><Play size={18} /> Start</>}
          </Button>
          <Button variant="secondary" onClick={reset} size="lg">
            <RotateCcw size={18} />
          </Button>
        </div>

        {subjects.length > 0 && modeIndex === 0 && (
          <div className="max-w-xs mx-auto">
            <select
              value={subjectId}
              onChange={e => setSubjectId(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">No subject</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        )}
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="text-center">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{completedSessions}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Sessions Today</p>
        </Card>
        <Card className="text-center">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{todayMinutes}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Minutes Today</p>
        </Card>
        <Card className="text-center">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{sessions.length}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Total Sessions</p>
        </Card>
      </div>

      {/* Recent Sessions */}
      {sessions.length > 0 && (
        <Card>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Recent Sessions</h2>
          <div className="space-y-2">
            {sessions.slice(0, 5).map(session => (
              <div key={session.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                <CheckCircle2 size={16} className="text-emerald-500" />
                <div className="flex-1">
                  <span className="text-sm text-gray-700 dark:text-gray-300">{session.duration} min session</span>
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(session.completed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
