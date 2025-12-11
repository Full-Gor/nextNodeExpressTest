'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-xl font-bold mb-4">E-Shop</h3>
            <p className="text-gray-400">
              Votre boutique en ligne de confiance pour tous vos achats. Qualité, service et satisfaction garantis.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Liens rapides</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/produits" className="text-gray-400 hover:text-white transition">
                  Tous les produits
                </Link>
              </li>
              <li>
                <Link href="/categories" className="text-gray-400 hover:text-white transition">
                  Catégories
                </Link>
              </li>
              <li>
                <Link href="/a-propos" className="text-gray-400 hover:text-white transition">
                  À propos
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-400 hover:text-white transition">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Catégories</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/produits?category=1" className="text-gray-400 hover:text-white transition">
                  Électronique
                </Link>
              </li>
              <li>
                <Link href="/produits?category=2" className="text-gray-400 hover:text-white transition">
                  Vêtements
                </Link>
              </li>
              <li>
                <Link href="/produits?category=3" className="text-gray-400 hover:text-white transition">
                  Maison & Jardin
                </Link>
              </li>
              <li>
                <Link href="/produits?category=4" className="text-gray-400 hover:text-white transition">
                  Sports
                </Link>
              </li>
              <li>
                <Link href="/produits?category=5" className="text-gray-400 hover:text-white transition">
                  Livres
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Contact</h4>
            <ul className="space-y-2 text-gray-400">
              <li>123 Rue du Commerce</li>
              <li>75001 Paris, France</li>
              <li>contact@eshop.fr</li>
              <li>+33 1 23 45 67 89</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} E-Shop. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
