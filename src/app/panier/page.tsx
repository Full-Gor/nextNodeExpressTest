'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useStore } from '@/store/useStore';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const { user, cartItems, cartTotal, updateCartItem, removeFromCart, clearCart, checkout, showNotification } = useStore();

  useEffect(() => {
    if (!user) {
      router.push('/connexion');
    }
  }, [user, router]);

  const handleQuantityChange = async (productId: number, newQuantity: number) => {
    try {
      await updateCartItem(productId, newQuantity);
    } catch (error: any) {
      showNotification('error', error.message);
    }
  };

  const handleRemove = async (productId: number) => {
    try {
      await removeFromCart(productId);
    } catch (error: any) {
      showNotification('error', error.message);
    }
  };

  const handleClearCart = async () => {
    if (confirm('Êtes-vous sûr de vouloir vider votre panier ?')) {
      try {
        await clearCart();
        showNotification('success', 'Panier vidé');
      } catch (error: any) {
        showNotification('error', error.message);
      }
    }
  };

  const handleCheckout = async () => {
    try {
      const result = await checkout();
      router.push('/commandes');
    } catch (error: any) {
      showNotification('error', error.message);
    }
  };

  if (!user) {
    return null;
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center">
          <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Votre panier est vide</h1>
          <p className="text-gray-600 mb-6">Découvrez nos produits et ajoutez-les à votre panier</p>
          <Link
            href="/produits"
            className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition"
          >
            Voir les produits
            <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Mon panier</h1>

      <div className="lg:flex lg:gap-8">
        {/* Cart Items */}
        <div className="lg:flex-1">
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center">
              <span className="text-gray-600">{cartItems.length} article(s)</span>
              <button
                onClick={handleClearCart}
                className="text-red-600 hover:text-red-700 text-sm flex items-center gap-1"
              >
                <Trash2 size={16} />
                Vider le panier
              </button>
            </div>

            <div className="divide-y">
              {cartItems.map((item) => (
                <div key={item.id} className="p-4 flex gap-4">
                  <div className="relative w-24 h-24 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                        Pas d&apos;image
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <Link
                      href={`/produits/${item.product_id}`}
                      className="font-semibold text-gray-800 hover:text-primary-600"
                    >
                      {item.name}
                    </Link>
                    <p className="text-primary-600 font-bold mt-1">
                      {item.price.toFixed(2)} €
                    </p>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleQuantityChange(item.product_id, item.quantity - 1)}
                          className="p-1 border border-gray-300 rounded hover:bg-gray-100"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(item.product_id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="p-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Plus size={16} />
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-semibold">
                          {(item.price * item.quantity).toFixed(2)} €
                        </span>
                        <button
                          onClick={() => handleRemove(item.product_id)}
                          className="text-red-500 hover:text-red-600"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:w-80 mt-8 lg:mt-0">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Récapitulatif</h2>

            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Sous-total</span>
                <span>{cartTotal.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Livraison</span>
                <span>{cartTotal >= 50 ? 'Gratuite' : '4.99 €'}</span>
              </div>
            </div>

            <div className="border-t pt-4 mb-6">
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary-600">
                  {(cartTotal + (cartTotal >= 50 ? 0 : 4.99)).toFixed(2)} €
                </span>
              </div>
              {cartTotal < 50 && (
                <p className="text-sm text-gray-500 mt-2">
                  Plus que {(50 - cartTotal).toFixed(2)} € pour la livraison gratuite
                </p>
              )}
            </div>

            <button
              onClick={handleCheckout}
              className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition flex items-center justify-center gap-2"
            >
              Commander
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
