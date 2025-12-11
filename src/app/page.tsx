'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ProductCard from '@/components/ProductCard';
import { api } from '@/lib/api';
import { Product, Category } from '@/lib/types';
import { ArrowRight, Truck, Shield, CreditCard, Headphones } from 'lucide-react';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          api.getProducts({ limit: 8 }),
          api.getCategories(),
        ]);
        setProducts(productsRes.products);
        setCategories(categoriesRes);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-24">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Bienvenue sur E-Shop
            </h1>
            <p className="text-xl mb-8 text-primary-100">
              Découvrez notre large sélection de produits de qualité à des prix imbattables.
              Livraison rapide et service client exceptionnel.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/produits"
                className="bg-white text-primary-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition flex items-center gap-2"
              >
                Voir les produits
                <ArrowRight size={20} />
              </Link>
              <Link
                href="/categories"
                className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition"
              >
                Explorer les catégories
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent"></div>
      </section>

      {/* Features */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex flex-col items-center text-center p-4">
              <div className="bg-primary-100 p-3 rounded-full mb-3">
                <Truck className="text-primary-600" size={24} />
              </div>
              <h3 className="font-semibold text-gray-800">Livraison gratuite</h3>
              <p className="text-sm text-gray-600">Dès 50€ d&apos;achat</p>
            </div>
            <div className="flex flex-col items-center text-center p-4">
              <div className="bg-primary-100 p-3 rounded-full mb-3">
                <Shield className="text-primary-600" size={24} />
              </div>
              <h3 className="font-semibold text-gray-800">Paiement sécurisé</h3>
              <p className="text-sm text-gray-600">100% sécurisé</p>
            </div>
            <div className="flex flex-col items-center text-center p-4">
              <div className="bg-primary-100 p-3 rounded-full mb-3">
                <CreditCard className="text-primary-600" size={24} />
              </div>
              <h3 className="font-semibold text-gray-800">Retours gratuits</h3>
              <p className="text-sm text-gray-600">Sous 30 jours</p>
            </div>
            <div className="flex flex-col items-center text-center p-4">
              <div className="bg-primary-100 p-3 rounded-full mb-3">
                <Headphones className="text-primary-600" size={24} />
              </div>
              <h3 className="font-semibold text-gray-800">Support 24/7</h3>
              <p className="text-sm text-gray-600">À votre écoute</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
              Nos catégories
            </h2>
            <Link
              href="/categories"
              className="text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              Voir tout <ArrowRight size={18} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/produits?category=${category.id}`}
                className="group relative rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow"
              >
                <div className="aspect-square relative bg-gray-100">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary-400 to-primary-600" />
                  )}
                  <div className="absolute inset-0 bg-black bg-opacity-40 group-hover:bg-opacity-30 transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white font-semibold text-lg text-center px-2">
                      {category.name}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
              Produits populaires
            </h2>
            <Link
              href="/produits"
              className="text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              Voir tout <ArrowRight size={18} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Rejoignez notre communauté
          </h2>
          <p className="text-primary-100 mb-8 max-w-2xl mx-auto">
            Créez un compte pour profiter de tous nos avantages : suivi de commandes,
            liste de favoris, historique d&apos;achats et bien plus encore.
          </p>
          <Link
            href="/inscription"
            className="inline-block bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Créer un compte gratuitement
          </Link>
        </div>
      </section>
    </div>
  );
}
