'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { api } from '@/lib/api';
import { useStore } from '@/store/useStore';
import { Order } from '@/lib/types';

const statusLabels: Record<string, { label: string; color: string }> = {
  pending: { label: 'En attente', color: 'bg-yellow-100 text-yellow-700' },
  confirmed: { label: 'Confirmée', color: 'bg-blue-100 text-blue-700' },
  shipped: { label: 'Expédiée', color: 'bg-purple-100 text-purple-700' },
  delivered: { label: 'Livrée', color: 'bg-green-100 text-green-700' },
  cancelled: { label: 'Annulée', color: 'bg-red-100 text-red-700' },
};

const statusOptions = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrdersPage() {
  const { showNotification } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);

  const fetchData = async () => {
    try {
      const data = await api.getAllOrders();
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatusChange = async (orderId: number, status: string) => {
    try {
      await api.updateOrderStatus(orderId, status);
      showNotification('success', 'Statut mis à jour');
      fetchData();
    } catch (error: any) {
      showNotification('error', error.message);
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
      <h1 className="text-2xl font-bold text-gray-800 mb-8">Gestion des commandes</h1>

      {orders.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
          Aucune commande
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div
                className="p-4 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
              >
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-gray-800">#{order.id}</span>
                  <span className="text-gray-600">{order.username}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-gray-600">
                    {new Date(order.created_at).toLocaleDateString('fr-FR')}
                  </span>
                  <span className="font-semibold text-primary-600">{order.total.toFixed(2)} €</span>
                  <select
                    value={order.status}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleStatusChange(order.id, e.target.value);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className={`px-3 py-1 rounded-full text-sm border-0 cursor-pointer ${statusLabels[order.status]?.color}`}
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {statusLabels[status].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {expandedOrder === order.id && (
                <div className="p-4 bg-gray-50 border-t">
                  <h4 className="font-medium text-gray-800 mb-3">Articles commandés</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex gap-3 bg-white p-3 rounded-lg">
                        <div className="relative w-16 h-16 bg-gray-100 rounded shrink-0">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              className="object-cover rounded"
                              unoptimized
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                              N/A
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-gray-800 truncate">{item.name}</p>
                          <p className="text-sm text-gray-600">
                            {item.quantity} x {item.price.toFixed(2)} €
                          </p>
                          <p className="text-sm font-semibold text-primary-600">
                            {(item.quantity * item.price).toFixed(2)} €
                          </p>
                        </div>
                      </div>
                    ))}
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
