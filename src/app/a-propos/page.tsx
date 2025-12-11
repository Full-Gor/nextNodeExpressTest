'use client';

import Image from 'next/image';
import { Users, Target, Award, Heart } from 'lucide-react';

export default function AboutPage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">À propos de E-Shop</h1>
          <p className="text-xl text-primary-100 max-w-2xl mx-auto">
            Votre partenaire de confiance pour tous vos achats en ligne depuis 2020
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="md:flex items-center gap-12">
            <div className="md:w-1/2 mb-8 md:mb-0">
              <div className="relative h-80 rounded-lg overflow-hidden shadow-lg bg-gradient-to-br from-primary-400 to-primary-600">
                <div className="absolute inset-0 flex items-center justify-center text-white text-6xl font-bold">
                  E-Shop
                </div>
              </div>
            </div>
            <div className="md:w-1/2">
              <h2 className="text-3xl font-bold text-gray-800 mb-4">Notre histoire</h2>
              <p className="text-gray-600 mb-4">
                E-Shop est né d&apos;une vision simple : rendre le shopping en ligne accessible,
                agréable et fiable pour tous. Fondé en 2020, nous avons commencé comme une
                petite boutique en ligne et nous sommes devenus l&apos;une des destinations
                préférées des acheteurs en ligne.
              </p>
              <p className="text-gray-600 mb-4">
                Notre équipe passionnée travaille chaque jour pour vous offrir les meilleurs
                produits aux meilleurs prix, avec un service client exceptionnel qui fait
                notre réputation.
              </p>
              <p className="text-gray-600">
                Aujourd&apos;hui, nous servons des milliers de clients satisfaits et continuons
                à grandir grâce à votre confiance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-800 text-center mb-12">Nos valeurs</h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="text-primary-600" size={32} />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Client d&apos;abord</h3>
              <p className="text-gray-600">
                Votre satisfaction est notre priorité absolue. Nous sommes là pour vous.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="text-primary-600" size={32} />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Qualité</h3>
              <p className="text-gray-600">
                Nous sélectionnons rigoureusement chaque produit pour garantir la meilleure qualité.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="text-primary-600" size={32} />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Excellence</h3>
              <p className="text-gray-600">
                Nous visons l&apos;excellence dans tout ce que nous faisons, du service à la livraison.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="text-primary-600" size={32} />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Passion</h3>
              <p className="text-gray-600">
                Notre passion pour le commerce nous pousse à toujours nous améliorer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">5000+</div>
              <div className="text-gray-600">Clients satisfaits</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">1000+</div>
              <div className="text-gray-600">Produits disponibles</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">50+</div>
              <div className="text-gray-600">Marques partenaires</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">4.8/5</div>
              <div className="text-gray-600">Note moyenne</div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-800 text-center mb-12">Notre équipe</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: 'Marie Dupont', role: 'Fondatrice & CEO', initials: 'MD' },
              { name: 'Pierre Martin', role: 'Directeur Commercial', initials: 'PM' },
              { name: 'Sophie Bernard', role: 'Responsable Service Client', initials: 'SB' },
            ].map((member, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow-md text-center">
                <div className="w-24 h-24 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-white">{member.initials}</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-800">{member.name}</h3>
                <p className="text-gray-600">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
