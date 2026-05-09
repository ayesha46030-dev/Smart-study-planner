export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

export interface Subject {
  id: string;
  user_id: string;
  name: string;
  color: string;
  icon: string;
  description: string;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  deadline: string | null;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
  subject?: Subject;
}

export interface Exam {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  date: string;
  time: string;
  location: string;
  notes: string;
  created_at: string;
  subject?: Subject;
}

export interface StudySession {
  id: string;
  user_id: string;
  subject_id: string | null;
  duration: number;
  completed_at: string;
  created_at: string;
  subject?: Subject;
}
