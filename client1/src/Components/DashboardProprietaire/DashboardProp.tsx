import React, { useState, useEffect } from 'react';
import {
  Home,
  MapPin,
  DollarSign,
  Eye,
  MessageSquare,
  Plus,
  ArrowRight,
  CheckCircle,
  TrendingUp,
  Sparkles,
  Users,
  LayoutDashboard,
  Building
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface DashboardStats {
  totalProperties: number;
  activeProperties: number;
  totalViews: number;
  revenue: number;
  recentProperties: any[];
}

export default function DashboardProp() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalProperties: 0,
    activeProperties: 0,
    totalViews: 0,
    revenue: 0,
    recentProperties: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;

        if (!user || user.role !== 'Proprietaire') {
          navigate('/auth');
          return;
        }

        const res = await axios.get(`http://localhost:3500/home/proprietaire/${user.id || user._id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data.success) {
          const homes = res.data.homes || res.data.data || [];
          setStats({
            totalProperties: homes.length,
            activeProperties: homes.filter((h: any) => h.statut === 'disponible').length,
            totalViews: homes.reduce((acc: number, h: any) => acc + (h.vues || 0), 0),
            revenue: homes.filter((h: any) => h.statut === 'loué').reduce((acc: number, h: any) => acc + (h.prix || 0), 0),
            recentProperties: homes.slice(0, 4)
          });
        }
      } catch (err) {
        console.error('Erreur stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [navigate]);

  const statCards = [
    {
      title: 'Total Propriétés',
      value: stats.totalProperties.toString(),
      change: `Dont ${stats.activeProperties} actives`,
      icon: Home,
      color: 'from-airbnb-green to-airbnb-dark',
      bgColor: 'bg-emerald-50',
      iconColor: 'text-airbnb-green'
    },
    {
      title: 'Revenus Mensuels (Est.)',
      value: `${stats.revenue} DT`,
      change: 'Basé sur biens loués',
      icon: DollarSign,
      color: 'from-airbnb-green to-emerald-700',
      bgColor: 'bg-emerald-50',
      iconColor: 'text-airbnb-green'
    },
    {
      title: 'Vues Totales',
      value: stats.totalViews.toLocaleString(),
      change: '+12.5% ce mois',
      icon: Eye,
      color: 'from-airbnb-light to-airbnb-green',
      bgColor: 'bg-emerald-50',
      iconColor: 'text-airbnb-green'
    },
    {
      title: 'Messages',
      value: '5',
      change: '2 non lus',
      icon: MessageSquare,
      color: 'from-green-600 to-airbnb-dark',
      bgColor: 'bg-emerald-50',
      iconColor: 'text-airbnb-green'
    }
  ];

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-8 animate-fade-in">
      {/* 1. WELCOME HEADER - Slim & Bold */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tight flex items-center gap-3">
            <div className="p-3 bg-white border border-airbnb-gold/20 rounded-2xl shadow-sm text-airbnb-green">
              <LayoutDashboard size={28} />
            </div>
            Mon Espace
          </h1>
          <p className="text-gray-400 font-bold uppercase tracking-[0.2em] text-[10px] mt-2 ml-1">
            Gérez vos biens avec élégance et précision
          </p>
        </div>

        <button
          onClick={() => navigate('/add-house')}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 sm:px-8 py-3 sm:py-3.5 bg-airbnb-green text-white rounded-2xl hover:bg-airbnb-dark transition-all shadow-xl hover:shadow-airbnb-green/20 font-black text-sm tracking-tight active:scale-95 border border-airbnb-gold/10"
        >
          <Plus className="w-5 h-5 text-airbnb-gold" />
          Ajouter un bien
        </button>
      </div>

      {/* 2. STATS GRID - Slimmer Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => (
          <div
            key={index}
            className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-[2rem] border border-gray-100 shadow-lg shadow-airbnb-green/5 group hover:border-airbnb-gold/30 transition-all duration-300 relative overflow-hidden"
          >
            <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <card.icon size={80} />
            </div>

            <div className="flex items-center justify-between mb-8">
              <div className={`p-2 sm:p-3 ${card.bgColor} rounded-xl sm:rounded-2xl group-hover:scale-110 transition-transform border border-airbnb-gold/10`}>
                <card.icon className={`w-4 h-4 sm:w-5 sm:h-5 ${card.iconColor}`} />
              </div>
              <div className="flex items-center gap-1 text-[9px] font-black text-airbnb-gold uppercase tracking-[0.1em]">

              </div>
            </div>

            <div>
              <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">{card.title}</p>
              <div className="flex items-baseline gap-1">
                <h3 className="text-xl sm:text-3xl font-black text-gray-900">{card.value}</h3>
              </div>
              <div className="flex items-center gap-1 mt-2">
                <div className="h-1 w-1 rounded-full bg-airbnb-green"></div>
                <p className="text-[10px] font-bold text-airbnb-green uppercase tracking-tighter">
                  {card.change}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* 3. RECENT PROPERTIES - Slim Design */}
        <div className="lg:col-span-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg sm:text-xl font-black text-gray-900">Annonces Récentes</h3>
            <button
              onClick={() => navigate('/houses')}
              className="text-[10px] font-black text-airbnb-green uppercase tracking-widest hover:text-airbnb-dark underline underline-offset-8 decoration-airbnb-gold/40 hover:decoration-airbnb-gold transition-all"
            >
              Voir le catalogue complet
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 opacity-50">
              {[1, 2].map(i => <div key={i} className="aspect-[16/10] bg-gray-100 rounded-3xl animate-pulse"></div>)}
            </div>
          ) : stats.recentProperties.length === 0 ? (
            <div className="bg-gray-50 rounded-[2rem] p-12 text-center border-2 border-dashed border-gray-100">
              <Building className="w-12 h-12 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Aucun bien publié pour le moment</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {stats.recentProperties.map((prop: any) => (
                <div
                  key={prop._id}
                  onClick={() => navigate(`/property/${prop._id}`)}
                  className="group bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-2xl shadow-airbnb-green/5 hover:border-airbnb-gold/30 transition-all cursor-pointer active:scale-[0.98]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={prop.images[0] || 'https://via.placeholder.com/800x500'}
                      alt=""
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-in-out"
                    />
                    <div className="absolute top-4 left-4 flex gap-2">
                      <div className="px-3 py-1.5 bg-white/95 backdrop-blur rounded-xl text-[10px] font-black text-airbnb-green shadow-sm border border-airbnb-gold/10 uppercase tracking-tighter">
                        {prop.type}
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-black text-gray-900 text-base lg:text-lg leading-tight truncate flex-1 pr-4">{prop.titre}</h4>
                      <div className="text-right">
                        <span className="text-xl font-black text-airbnb-green">{prop.prix} DT</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                        <MapPin size={12} className="text-airbnb-gold" />
                        {prop.adresse.ville}
                      </p>
                      <div className="flex items-center gap-1 text-airbnb-gold">
                        <TrendingUp size={12} />
                        <span className="text-[10px] font-black uppercase tracking-tighter">Performance</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 4. QUICK ACTIONS & HELP - Slim Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-airbnb-dark text-white rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden group">
            <div className="absolute -right-10 -bottom-10 opacity-20 rotate-12 group-hover:rotate-0 transition-transform duration-700">
              <Sparkles size={160} className="text-airbnb-gold" />
            </div>
            <h3 className="text-2xl font-black mb-6 relative z-10">Gestion Rapide</h3>
            <div className="space-y-4 relative z-10">
              {[
                { label: 'Mes Logements', icon: Home, path: '/my-properties' },
                { label: 'Demandes de visite', icon: MessageSquare, path: '/visits' },
                { label: 'Mon Profil', icon: Users, path: '/profile' }
              ].map((action, i) => (
                <button
                  key={i}
                  onClick={() => navigate(action.path)}
                  className="w-full flex items-center justify-between p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all group/btn border border-white/5"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/10 rounded-xl text-airbnb-gold">
                      <action.icon size={18} />
                    </div>
                    <span className="font-bold text-sm tracking-tight">{action.label}</span>
                  </div>
                  <ArrowRight size={16} className="opacity-0 group-hover/btn:opacity-100 group-hover/btn:translate-x-1 transition-all" />
                </button>
              ))}
            </div>
          </div>

          <div className="bg-emerald-50 rounded-[2rem] p-8 border border-airbnb-gold/10">
            <h4 className="text-lg font-black text-gray-900 mb-2">Besoin d'aide ?</h4>
            <p className="text-sm text-gray-500 font-medium mb-6">Notre équipe support est disponible 24/7 pour vous accompagner.</p>
            <button className="w-full py-3.5 bg-white border border-gray-200 text-airbnb-green font-black rounded-2xl hover:border-airbnb-green transition-all text-xs uppercase tracking-widest shadow-sm">
              Contacter le support
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}