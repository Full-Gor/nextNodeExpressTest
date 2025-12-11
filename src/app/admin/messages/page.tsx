'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useStore } from '@/store/useStore';
import { ContactMessage } from '@/lib/types';
import { Mail, MailOpen, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

export default function AdminMessagesPage() {
  const { showNotification } = useStore();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedMessage, setExpandedMessage] = useState<number | null>(null);

  const fetchData = async () => {
    try {
      const data = await api.getContacts();
      setMessages(data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleMarkRead = async (id: number) => {
    try {
      await api.markContactRead(id);
      fetchData();
    } catch (error: any) {
      showNotification('error', error.message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Supprimer ce message ?')) return;
    try {
      await api.deleteContact(id);
      showNotification('success', 'Message supprimé');
      fetchData();
    } catch (error: any) {
      showNotification('error', error.message);
    }
  };

  const toggleExpand = (id: number) => {
    if (expandedMessage === id) {
      setExpandedMessage(null);
    } else {
      setExpandedMessage(id);
      const message = messages.find((m) => m.id === id);
      if (message && !message.is_read) {
        handleMarkRead(id);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-8">Messages de contact</h1>

      {messages.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
          Aucun message
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`bg-white rounded-lg shadow-md overflow-hidden ${
                !message.is_read ? 'border-l-4 border-primary-500' : ''
              }`}
            >
              <div
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                onClick={() => toggleExpand(message.id)}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-full ${
                    message.is_read ? 'bg-gray-100' : 'bg-primary-100'
                  }`}>
                    {message.is_read ? (
                      <MailOpen className="text-gray-500" size={20} />
                    ) : (
                      <Mail className="text-primary-600" size={20} />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-800">{message.name}</span>
                      {!message.is_read && (
                        <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded">
                          Nouveau
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{message.subject}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500">
                    {new Date(message.created_at).toLocaleDateString('fr-FR')}
                  </span>
                  {expandedMessage === message.id ? (
                    <ChevronUp className="text-gray-400" size={20} />
                  ) : (
                    <ChevronDown className="text-gray-400" size={20} />
                  )}
                </div>
              </div>

              {expandedMessage === message.id && (
                <div className="p-4 bg-gray-50 border-t">
                  <div className="mb-4">
                    {message.email && (
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Email:</strong> {message.email}
                      </p>
                    )}
                    <p className="text-sm text-gray-600">
                      <strong>Date:</strong>{' '}
                      {new Date(message.created_at).toLocaleString('fr-FR')}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-lg border">
                    <p className="whitespace-pre-wrap text-gray-700">{message.message}</p>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(message.id);
                      }}
                      className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 size={18} />
                      Supprimer
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
