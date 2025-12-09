// src/Components/Dashboard.js
import React from 'react';
import { Eye, MessageSquare, DollarSign, Home, TrendingUp, PlusCircle, Calendar, Package } from 'lucide-react';

export default function Dashboard() {
  const statCards = [
    { title: 'Total des vues', value: '1,248', change: '+12.5%', icon: Eye, color: '#4F46E5', trend: 'up' },
    { title: 'Messages reçus', value: '86', change: '+8.2%', icon: MessageSquare, color: '#0EA5E9', trend: 'up' },
    { title: 'Revenus mensuels', value: '€4,850', change: '+5.3%', icon: DollarSign, color: '#10B981', trend: 'up' },
    { title: 'Propriétés', value: '12', change: '+2', icon: Home, color: '#F59E0B', trend: 'up' }
  ];

  return (
    <div> {/* Pas de div extérieure avec marge */}
      {/* Header - Sans marge en haut */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-gray-600 mt-1">Bienvenue sur votre espace personnel</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all">
          <PlusCircle className="w-4 h-4" />
          <span className="font-medium">Nouvelle action</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg`} style={{ backgroundColor: `${card.color}20` }}>
                  <Icon className="w-6 h-6" style={{ color: card.color }} />
                </div>
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-sm font-medium ${
                  card.trend === 'up' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {card.trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <span>↓</span>}
                  {card.change}
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{card.value}</h3>
              <p className="text-gray-600 text-sm">{card.title}</p>
            </div>
          );
        })}
      </div>

      {/* Activités */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Activités récentes</h2>
        <div className="space-y-4">
          {[
            { type: 'visite', description: 'Nouvelle visite programmée', time: '10 min', user: 'Marie Dubois' },
            { type: 'message', description: 'Message de Sophie Martin', time: '30 min', user: 'Sophie Martin' },
            { type: 'reservation', description: 'Réservation confirmée', time: '2h', user: 'Pierre Leroy' },
          ].map((activity, index) => (
            <div key={index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                activity.type === 'visite' ? 'bg-blue-100 text-blue-600' :
                activity.type === 'message' ? 'bg-green-100 text-green-600' :
                'bg-purple-100 text-purple-600'
              }`}>
                {activity.type === 'visite' && <Calendar className="w-4 h-4" />}
                {activity.type === 'message' && <MessageSquare className="w-4 h-4" />}
                {activity.type === 'reservation' && <Package className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">{activity.description}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-gray-500">par {activity.user}</span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-sm text-gray-500">{activity.time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}