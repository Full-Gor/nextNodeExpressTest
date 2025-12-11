'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useStore } from '@/store/useStore';
import { Product } from '@/lib/types';
import { Heart, ShoppingCart, Minus, Plus, ArrowLeft } from 'lucide-react';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, addToCart, addToFavorites, removeFromFavorites, isFavorite, showNotification } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  const productId = parseInt(params.id as string);
  const isInFavorites = product ? isFavorite(product.id) : false;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await api.getProduct(productId);
        setProduct(data);
      } catch (error) {
        console.error('Error fetching product:', error);
        showNotification('error', 'Produit non trouvé');
        router.push('/produits');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [productId, router, showNotification]);

  const handleAddToCart = async () => {
    if (!user) {
      showNotification('error', 'Connectez-vous pour ajouter au panier');
      router.push('/connexion');
      return;
    }
    try {
      await addToCart(productId, quantity);
    } catch (error: any) {
      showNotification('error', error.message);
    }
  };

  const handleToggleFavorite = async () => {
    if (!user) {
      showNotification('error', 'Connectez-vous pour ajouter aux favoris');
      router.push('/connexion');
      return;
    }
    try {
      if (isInFavorites) {
        await removeFromFavorites(productId);
      } else {
        await addToFavorites(productId);
      }
    } catch (error: any) {
      showNotification('error', error.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-gray-600 hover:text-primary-600 mb-6"
      >
        <ArrowLeft size={20} />
        Retour
      </button>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="md:flex">
          {/* Image */}
          <div className="md:w-1/2">
            <div className="relative aspect-square bg-gray-100">
              {product.image ? (
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  Pas d&apos;image
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="md:w-1/2 p-6 md:p-8">
            <div className="mb-2">
              <Link
                href={`/produits?category=${product.category_id}`}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                {product.category_name || 'Non catégorisé'}
              </Link>
            </div>

            <h1 className="text-3xl font-bold text-gray-800 mb-4">
              {product.name}
            </h1>

            <p className="text-gray-600 mb-6">{product.description}</p>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl font-bold text-primary-600">
                {product.price.toFixed(2)} €
              </span>
              {product.stock > 0 ? (
                <span className={`px-3 py-1 rounded-full text-sm ${
                  product.stock < 10 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
                }`}>
                  {product.stock < 10 ? `Plus que ${product.stock} en stock` : 'En stock'}
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-sm bg-red-100 text-red-700">
                  Rupture de stock
                </span>
              )}
            </div>

            {product.stock > 0 && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantité
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                  >
                    <Minus size={20} />
                  </button>
                  <span className="w-12 text-center text-lg font-semibold">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-semibold transition ${
                  product.stock === 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-primary-600 text-white hover:bg-primary-700'
                }`}
              >
                <ShoppingCart size={20} />
                Ajouter au panier
              </button>
              <button
                onClick={handleToggleFavorite}
                className={`p-3 rounded-lg border transition ${
                  isInFavorites
                    ? 'bg-red-500 border-red-500 text-white'
                    : 'border-gray-300 text-gray-600 hover:border-red-500 hover:text-red-500'
                }`}
              >
                <Heart size={24} fill={isInFavorites ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
