// App.tsx (React + TypeScript recommandé)

import React, { useState, useEffect } from 'react';

// Type pour une maison
interface House {
  id: number;
  title: string;
  price: string;
  location: string;
  bedrooms: number;
  bathrooms: number;
  area: string; // ex: "120 m²"
  image: string; // URL de l'image
  description: string;
}

function App() {
  const [houses, setHouses] = useState<House[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Appel API au chargement
  useEffect(() => {
    const fetchHouses = async () => {
      try {
        // Remplace cette URL par ta vraie API
        const response = await fetch('https://my-json-server.typicode.com/tonpseudo/demo-real-estate/houses');
        
        // Ou utilise une API locale : http://localhost:3001/houses
        
        if (!response.ok) throw new Error('Impossible de charger les maisons');

        const data: House[] = await response.json();
        setHouses(data);
        setLoading(false);
      } catch (err) {
        setError('Erreur de chargement des données');
        setLoading(false);
        console.error(err);
      }
    };

    fetchHouses();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-xl">
        Chargement des maisons...
      </div>
    );
  }

  if (error) {
    return <div className="text-center text-red-600 text-2xl mt-10">{error}</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-12">
          Nos Maisons à Vendre
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {houses.map((house) => (
            <div
              key={house.id}
              className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden hover:shadow-lg transition-shadow duration-300"
            >
              {/* Image */}
              <a href={`/house/${house.id}`}>
                <img
                  src={house.image || '/placeholder-house.jpg'}
                  alt={house.title}
                  className="w-full h-56 object-cover"
                />
              </a>

              {/* Contenu */}
              <div className="p-5">
                <a href={`/house/${house.id}`}>
                  <h5 className="text-xl font-semibold text-gray-900 mb-2 hover:text-blue-600 transition">
                    {house.title}
                  </h5>
                </a>

                <p className="text-2xl font-bold text-blue-600 mb-3">
                  {house.price}
                </p>

                <p className="text-gray-600 text-sm mb-4">
                  📍 {house.location}
                </p>

                <p className="text-gray-700 text-sm mb-5 line-clamp-2">
                  {house.description}
                </p>

                <div className="flex items-center justify-between text-gray-500 text-sm border-t pt-4">
                  <span>🛏️ {house.bedrooms} chambres</span>
                  <span>🚿 {house.bathrooms} sdb</span>
                  <span>📏 {house.area}</span>
                </div>

                <a
                  href={`/house/${house.id}`}
                  className="mt-5 inline-flex items-center w-full justify-center bg-blue-600 text-white font-medium text-sm px-5 py-3 rounded-md hover:bg-blue-700 transition"
                >
                  Voir les détails
                  <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;