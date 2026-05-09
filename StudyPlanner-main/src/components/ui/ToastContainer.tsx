import { useToast } from '../../contexts/ToastContext';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';

const icons = {
  success: <CheckCircle size={18} className="text-emerald-500" />,
  error: <XCircle size={18} className="text-red-500" />,
  info: <Info size={18} className="text-blue-500" />,
};

const bgColors = {
  success: 'border-emerald-200 dark:border-emerald-800',
  error: 'border-red-200 dark:border-red-800',
  info: 'border-blue-200 dark:border-blue-800',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-sm">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 border rounded-xl shadow-lg animate-slideInRight ${bgColors[toast.type]}`}
        >
          {icons[toast.type]}
          <span className="text-sm text-gray-700 dark:text-gray-200 flex-1">{toast.message}</span>
          <button onClick={() => removeToast(toast.id)} className="p-0.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
            <X size={14} className="text-gray-400" />
          </button>
        </div>
      ))}
    </div>
  );
}
