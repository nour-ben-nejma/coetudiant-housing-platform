
import React, { useState, useEffect } from 'react';
import {
  Eye,
  MessageSquare,
  DollarSign,
  Home,
  TrendingUp,
  PlusCircle,
  ArrowRight,
  MapPin,
  Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface Property {
  _id: string;
  titre: string;
  adresse: {
    ville: string;
  };
  prix: number;
  statut: string;
  dateCreation: string;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalProperties: 0,
    activeProperties: 0,
    totalViews: 1248, // Placeholder
    revenue: 0 // Placeholder or calculated if data existed
  });
  const [recentProperties, setRecentProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ name: string } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');

        if (userData) {
          setUser(JSON.parse(userData));
        }

        if (!token) return;

        // Fetch properties to calculate stats
        // We use the route that returns all properties for the logged in user
        // Extract userId from token payload if needed, but the endpoint usually handles it via middleware/params
        // Here we'll use the one we set up: /home/proprietaire (assuming it handles "?userId" or just via token if specific route exists)
        // Actually AddHome.js has /proprietaire/:userId. Let's get userId from token.

        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload.userId;

        const response = await axios.get(`http://localhost:3500/home/proprietaire/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.data.success) {
          const homes: Property[] = response.data.homes || [];

          setStats(prev => ({
            ...prev,
            totalProperties: homes.length,
            activeProperties: homes.filter(h => h.statut === 'disponible').length,
            // Calculate potential revenue from rented properties
            revenue: homes.filter(h => h.statut === 'loué').reduce((acc, curr) => acc + curr.prix, 0)
          }));

          // Get most recent 3
          // Assuming API returns in some order, or we sort
          const sorted = [...homes].sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime());
          setRecentProperties(sorted.slice(0, 3));
        }

      } catch (error) {
        console.error('Erreur chargement dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const statCards = [
    {
      title: 'Total Propriétés',
      value: stats.totalProperties.toString(),
      change: `Dont ${stats.activeProperties} actives`,
      icon: Home,
      color: 'from-blue-500 to-indigo-600',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600'
    },
    {
      title: 'Revenus Mensuels (Est.)',
      value: `€${stats.revenue}`,
      change: 'Basé sur biens loués',
      icon: DollarSign,
      color: 'from-emerald-500 to-teal-600',
      bgColor: 'bg-emerald-50',
      iconColor: 'text-emerald-600'
    },
    {
      title: 'Vues Totales',
      value: stats.totalViews.toLocaleString(),
      change: '+12.5% ce mois',
      icon: Eye,
      color: 'from-purple-500 to-violet-600',
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600'
    },
    {
      title: 'Messages',
      value: '5',
      change: '2 non lus',
      icon: MessageSquare,
      color: 'from-orange-500 to-amber-600',
      bgColor: 'bg-orange-50',
      iconColor: 'text-orange-600'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Bonjour, {user?.name || 'Propriétaire'} 👋
          </h1>
          <p className="text-gray-500 mt-1">Voici un aperçu de votre activité immobilière.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/add-house')}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg font-medium"
          >
            <PlusCircle className="w-5 h-5" />
            Ajouter un bien
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${card.bgColor}`}>
                  <Icon className={`w-6 h-6 ${card.iconColor}`} />
                </div>
                {index === 2 && ( // Example trend badge
                  <span className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                    <TrendingUp className="w-3 h-3" /> +12%
                  </span>
                )}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{card.value}</h3>
              <p className="text-gray-500 text-sm font-medium">{card.title}</p>
              <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                {card.change}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Properties (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Vos derniers biens</h2>
            <button
              onClick={() => navigate('/my-properties')}
              className="text-blue-600 text-sm font-medium hover:text-blue-700 flex items-center gap-1"
            >
              Voir tout <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-gray-400">Chargement...</div>
            ) : recentProperties.length > 0 ? (
              <div className="divide-y divide-gray-50">
                {recentProperties.map((property) => (
                  <div key={property._id} className="p-4 hover:bg-gray-50 transition-colors flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center text-gray-400">
                      <Home className="w-8 h-8 opacity-50" />
                      {/* Ideally show image here property.images[0] */}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-900 truncate">{property.titre}</h4>
                      <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {property.adresse.ville}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-3 h-3" /> {property.prix}€
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${property.statut === 'disponible' ? 'bg-green-100 text-green-700' :
                          property.statut === 'loué' ? 'bg-blue-100 text-blue-700' :
                            'bg-red-100 text-red-700'
                        }`}>
                        {property.statut.charAt(0).toUpperCase() + property.statut.slice(1)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <PlusCircle className="w-8 h-8 text-blue-500" />
                </div>
                <h3 className="text-gray-900 font-medium mb-1">Aucun bien ajouté</h3>
                <p className="text-gray-500 text-sm mb-4">Commencez par ajouter votre première propriété.</p>
                <button
                  onClick={() => navigate('/add-house')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  Ajouter maintenant
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions / Recent Activity (1/3 width) */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-gray-900">Actions Rapides</h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-3">
            <button onClick={() => navigate('/add-house')} className="w-full flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-blue-50 hover:text-blue-700 group transition-all">
              <span className="font-medium text-gray-700 group-hover:text-blue-700">Ajouter une annonce</span>
              <PlusCircle className="w-5 h-5 text-gray-400 group-hover:text-blue-500" />
            </button>
            <button onClick={() => navigate('/my-properties')} className="w-full flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-indigo-50 hover:text-indigo-700 group transition-all">
              <span className="font-medium text-gray-700 group-hover:text-indigo-700">Gérer mes biens</span>
              <Home className="w-5 h-5 text-gray-400 group-hover:text-indigo-500" />
            </button>
            <button onClick={() => navigate('/stats')} className="w-full flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-purple-50 hover:text-purple-700 group transition-all">
              <span className="font-medium text-gray-700 group-hover:text-purple-700">Voir statistiques</span>
              <TrendingUp className="w-5 h-5 text-gray-400 group-hover:text-purple-500" />
            </button>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl p-6 text-white shadow-lg overflow-hidden relative">
            <div className="relative z-10">
              <h3 className="font-bold text-lg mb-2">Besoin d'aide ?</h3>
              <p className="text-blue-100 text-sm mb-4">Consultez notre guide pour maximiser vos revenus locatifs.</p>
              <button className="px-4 py-2 bg-white text-blue-700 rounded-lg text-sm font-bold hover:bg-blue-50 transition-colors">
                Lire le guide
              </button>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full translate-x-1/3 -translate-y-1/3"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -translate-x-1/3 translate-y-1/3"></div>
          </div>
        </div>
      </div>
    </div>
  );
}