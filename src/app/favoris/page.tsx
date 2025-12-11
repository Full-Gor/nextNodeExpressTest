'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/store/useStore';
import ProductCard from '@/components/ProductCard';
import { Heart, ArrowRight } from 'lucide-react';

export default function FavoritesPage() {
  const router = useRouter();
  const { user, favorites } = useStore();

  useEffect(() => {
    if (!user) {
      router.push('/connexion');
    }
  }, [user, router]);

  if (!user) {
    return null;
  }

  if (favorites.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center">
          <Heart size={64} className="mx-auto text-gray-300 mb-4" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Aucun favori</h1>
          <p className="text-gray-600 mb-6">Ajoutez des produits à vos favoris pour les retrouver facilement</p>
          <Link
            href="/produits"
            className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition"
          >
            Découvrir nos produits
            <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Mes favoris</h1>
      <p className="text-gray-600 mb-8">{favorites.length} produit(s) dans vos favoris</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {favorites.map((product) => (
          <ProductCard
            key={product.id}
            product={{
              id: product.id,
              name: product.name,
              description: product.description,
              price: product.price,
              image: product.image,
              stock: product.stock,
              category_id: product.category_id,
              category_name: product.category_name,
              created_at: product.added_at,
            }}
          />
        ))}
      </div>
    </div>
  );
}
