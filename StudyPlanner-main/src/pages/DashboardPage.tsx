import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/ui/Card';
import CircularProgress from '../components/ui/CircularProgress';
import ProgressBar from '../components/ui/ProgressBar';
import EmptyState from '../components/ui/EmptyState';
import {
  CheckSquare, BookOpen, CalendarDays, Timer,
  Clock, ArrowRight, Sparkles, Target, Zap
} from 'lucide-react';
import type { Task, Subject, Exam, StudySession } from '../types';
import { MOTIVATIONAL_QUOTES, PRIORITY_COLORS } from '../utils/constants';

export default function DashboardPage() {
  const { userId } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [quote] = useState(() => MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);

  useEffect(() => {
    if (!userId) return;
    loadAll();
  }, [userId]);

  async function loadAll() {
    const [tasksRes, subjectsRes, examsRes, sessionsRes] = await Promise.all([
      supabase.from('tasks').select('*, subject:subjects(*)').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('subjects').select('*').eq('user_id', userId),
      supabase.from('exams').select('*, subject:subjects(*)').eq('user_id', userId).order('date', { ascending: true }),
      supabase.from('study_sessions').select('*').eq('user_id', userId).order('completed_at', { ascending: false }).limit(30),
    ]);
    setTasks(tasksRes.data || []);
    setSubjects(subjectsRes.data || []);
    setExams(examsRes.data || []);
    setSessions(sessionsRes.data || []);
    setLoading(false);
  }

  const todayTasks = tasks.filter(t => !t.completed && t.deadline === new Date().toISOString().split('T')[0]);
  const upcomingTasks = tasks.filter(t => !t.completed).slice(0, 5);
  const completedCount = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0;
  const upcomingExams = exams.filter(e => new Date(e.date) >= new Date()).slice(0, 3);
  const totalStudyMinutes = sessions.reduce((sum, s) => sum + s.duration, 0);
  const todayStudyMinutes = sessions
    .filter(s => new Date(s.completed_at).toDateString() === new Date().toDateString())
    .reduce((sum, s) => sum + s.duration, 0);

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weekData = weekDays.map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay() + i + 1);
    return sessions
      .filter(s => new Date(s.completed_at).toDateString() === d.toDateString())
      .reduce((sum, s) => sum + s.duration, 0);
  });
  const maxWeekMinutes = Math.max(...weekData, 1);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}!</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Here's your study overview for today.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Tasks Done', value: completedCount, total: totalTasks, icon: CheckSquare, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Subjects', value: subjects.length, total: null, icon: BookOpen, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
          { label: 'Upcoming Exams', value: upcomingExams.length, total: null, icon: CalendarDays, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
          { label: 'Study Time', value: `${Math.round(totalStudyMinutes / 60)}h`, total: null, icon: Timer, color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-900/20' },
        ].map((stat, i) => (
          <Card key={i} hover>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {stat.value}
                  {stat.total !== null && <span className="text-sm font-normal text-gray-400">/{stat.total}</span>}
                </p>
              </div>
              <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                <stat.icon size={18} className={stat.color} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Tasks */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">Today's Tasks</h2>
              <Link to="/tasks" className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                View All <ArrowRight size={12} />
              </Link>
            </div>
            {todayTasks.length === 0 && upcomingTasks.length === 0 ? (
              <EmptyState
                icon={<CheckSquare size={28} />}
                title="No tasks yet"
                description="Create your first study task to get started."
                action={<Link to="/tasks" className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">Add Task</Link>}
              />
            ) : (
              <div className="space-y-2">
                {(todayTasks.length > 0 ? todayTasks : upcomingTasks).map(task => (
                  <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <div className={`w-2 h-2 rounded-full ${PRIORITY_COLORS[task.priority].dot}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{task.title}</p>
                      {task.subject && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">{task.subject.name}</p>
                      )}
                    </div>
                    {task.deadline && (
                      <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                        <Clock size={12} />
                        {new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Weekly Study Activity */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">Weekly Study Activity</h2>
              <span className="text-xs text-gray-500 dark:text-gray-400">{Math.round(todayStudyMinutes)} min today</span>
            </div>
            <div className="flex items-end gap-2 h-32">
              {weekData.map((mins, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full relative rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700" style={{ height: 100 }}>
                    <div
                      className="absolute bottom-0 w-full bg-gradient-to-t from-blue-500 to-cyan-400 rounded-lg transition-all duration-700"
                      style={{ height: `${(mins / maxWeekMinutes) * 100}%`, minHeight: mins > 0 ? 4 : 0 }}
                    />
                  </div>
                  <span className="text-[10px] text-gray-400 dark:text-gray-500">{weekDays[i]}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Upcoming Exams */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">Upcoming Exams</h2>
              <Link to="/exams" className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                View All <ArrowRight size={12} />
              </Link>
            </div>
            {upcomingExams.length === 0 ? (
              <EmptyState
                icon={<CalendarDays size={28} />}
                title="No exams scheduled"
                description="Add your upcoming exams to stay prepared."
                action={<Link to="/exams" className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">Add Exam</Link>}
              />
            ) : (
              <div className="space-y-3">
                {upcomingExams.map(exam => {
                  const daysLeft = Math.ceil((new Date(exam.date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  const urgent = daysLeft <= 3;
                  return (
                    <div key={exam.id} className={`flex items-center gap-3 p-3 rounded-xl ${urgent ? 'bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800' : 'bg-gray-50 dark:bg-gray-800/50'}`}>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${urgent ? 'bg-red-100 dark:bg-red-900/40' : 'bg-amber-100 dark:bg-amber-900/30'}`}>
                        <CalendarDays size={18} className={urgent ? 'text-red-500' : 'text-amber-500'} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{exam.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {exam.subject?.name} &middot; {new Date(exam.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                      <span className={`text-xs font-bold ${urgent ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        {daysLeft}d left
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Overall Progress */}
          <Card className="text-center">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Overall Progress</h2>
            <div className="flex justify-center mb-3">
              <CircularProgress value={completionRate} size={100} strokeWidth={8} />
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{completedCount} of {totalTasks} tasks completed</p>
          </Card>

          {/* Subject Progress */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">Subjects</h2>
              <Link to="/subjects" className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline">Manage</Link>
            </div>
            {subjects.length === 0 ? (
              <EmptyState
                icon={<BookOpen size={28} />}
                title="No subjects"
                description="Add your courses to track progress."
                action={<Link to="/subjects" className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">Add Subject</Link>}
              />
            ) : (
              <div className="space-y-3">
                {subjects.slice(0, 5).map(subject => {
                  const subTasks = tasks.filter(t => t.subject_id === subject.id);
                  const subCompleted = subTasks.filter(t => t.completed).length;
                  const subTotal = subTasks.length;
                  const pct = subTotal > 0 ? (subCompleted / subTotal) * 100 : 0;
                  return (
                    <div key={subject.id}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: subject.color }} />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{subject.name}</span>
                        </div>
                        <span className="text-xs text-gray-400">{subCompleted}/{subTotal}</span>
                      </div>
                      <ProgressBar value={pct} color="" height="h-1.5" />
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Motivational Quote */}
          <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border-blue-100 dark:border-blue-800/30">
            <div className="flex items-start gap-3">
              <Sparkles size={18} className="text-amber-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm text-gray-700 dark:text-gray-300 italic leading-relaxed">"{quote.text}"</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">-- {quote.author}</p>
              </div>
            </div>
          </Card>

          {/* Quick Actions */}
          <Card>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { to: '/tasks', icon: Target, label: 'Add New Task', color: 'text-blue-500' },
                { to: '/timer', icon: Zap, label: 'Start Study Session', color: 'text-emerald-500' },
                { to: '/exams', icon: CalendarDays, label: 'Schedule Exam', color: 'text-amber-500' },
              ].map((action, i) => (
                <Link
                  key={i}
                  to={action.to}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
                >
                  <action.icon size={16} className={action.color} />
                  <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">{action.label}</span>
                  <ArrowRight size={14} className="ml-auto text-gray-300 dark:text-gray-600 group-hover:text-gray-500" />
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
