'use client';

import { useStore } from '@/store/useStore';
import { CheckCircle, XCircle, X } from 'lucide-react';

export default function Notification() {
  const { notification, clearNotification } = useStore();

  if (!notification) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-slideUp">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white`}
      >
        {notification.type === 'success' ? (
          <CheckCircle size={20} />
        ) : (
          <XCircle size={20} />
        )}
        <p>{notification.message}</p>
        <button onClick={clearNotification} className="ml-2 hover:opacity-80">
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
