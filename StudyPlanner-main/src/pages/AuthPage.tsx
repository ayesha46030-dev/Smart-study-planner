import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { GraduationCap, ArrowRight } from 'lucide-react';
import Button from '../components/ui/Button';

export default function AuthPage() {
  const [name, setName] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    login(name.trim());
    navigate('/dashboard');
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel - form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 bg-white dark:bg-gray-950">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center gap-2.5 mb-10">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
              <GraduationCap size={20} className="text-white" />
            </div>
            <span className="font-bold text-xl text-gray-900 dark:text-white">StudyFlow</span>
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Welcome to StudyFlow</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">Enter your name to get started with your study planner.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Alex"
                required
                autoFocus
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
              />
            </div>

            <Button type="submit" className="w-full" size="lg">
              Get Started
              <ArrowRight size={18} />
            </Button>
          </form>
        </div>
      </div>

      {/* Right panel - illustration */}
      <div className="hidden lg:flex flex-1 items-center justify-center bg-gradient-to-br from-blue-600 to-cyan-500 p-12">
        <div className="max-w-md text-center">
          <div className="w-24 h-24 rounded-3xl bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-8">
            <GraduationCap size={48} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Your Study Companion</h2>
          <p className="text-blue-100 text-lg leading-relaxed">
            Organize tasks, track subjects, manage exams, and stay focused with built-in Pomodoro sessions.
          </p>
          <div className="mt-10 flex items-center justify-center gap-6 text-white/80 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-300" />
              Task Management
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amber-300" />
              Study Timer
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-rose-300" />
              Exam Tracking
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
