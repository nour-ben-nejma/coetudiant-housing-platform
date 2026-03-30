import { GraduationCap, Home, ArrowRight, MapPin, Heart, PlusCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function RoleSelection() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F7F9FB] flex flex-col items-center justify-center px-4 py-12">

      {/* Container */}
      <div className="w-full max-w-4xl">

        {/* Header - Detailed but fine */}
        <div className="mb-12 text-center">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-3">
            Bienvenue sur <span className="text-airbnb-green">CoÉtudiant</span>
          </h1>
          <p className="text-sm text-gray-500 font-medium max-w-md mx-auto leading-relaxed">
            Pour une expérience personnalisée, choisissez le profil qui correspond à votre recherche.
          </p>
        </div>

        {/* Horizontal Cards on PC, Stacked on Mobile */}
        <div className="flex flex-col md:flex-row gap-6">

          {/* Option: Etudiant */}
          <div
            onClick={() => navigate('/StudentForm')}
            className="flex-1 bg-white border border-gray-100 rounded-[2rem] p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group relative overflow-hidden"
          >
            {/* Fine accent line */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-airbnb-green/20 group-hover:bg-airbnb-green transition-colors" />

            <div className="relative z-10">
              <div className="w-14 h-14 bg-airbnb-green/10 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
                <GraduationCap className="w-7 h-7 text-airbnb-green" />
              </div>

              <h2 className="text-xl font-black text-gray-900 mb-2">Je suis Étudiant</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-6 border-b border-slate-50 pb-2">Je cherche un logement</p>

              <ul className="space-y-4 mb-10">
                <li className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                  <div className="w-1.5 h-1.5 rounded-full bg-airbnb-green" />
                  Près de ma faculté 📍
                </li>
                <li className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                  <div className="w-1.5 h-1.5 rounded-full bg-airbnb-green" />
                  Alertes personnalisées 🔔
                </li>
              </ul>

              <div className="flex items-center gap-2 text-airbnb-green font-bold text-sm group-hover:gap-3 transition-all">
                Commencer
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Option: Proprietaire */}
          <div
            onClick={() => navigate('/ProprietaireForm')}
            className="flex-1 bg-white border border-gray-100 rounded-[2rem] p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group relative overflow-hidden"
          >
            {/* Fine accent line */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-airbnb-gold/20 group-hover:bg-airbnb-gold transition-colors" />

            <div className="relative z-10">
              <div className="w-14 h-14 bg-airbnb-gold/10 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110">
                <Home className="w-7 h-7 text-airbnb-gold" />
              </div>

              <h2 className="text-xl font-black text-gray-900 mb-2">Je suis Propriétaire</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-6 border-b border-slate-50 pb-2">Je propose un logement</p>

              <ul className="space-y-4 mb-10">
                <li className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                  <div className="w-1.5 h-1.5 rounded-full bg-airbnb-gold" />
                  Gestion des annonces 🏠
                </li>
                <li className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                  <div className="w-1.5 h-1.5 rounded-full bg-airbnb-gold" />
                  Mise en avant Premium ⭐
                </li>
              </ul>

              <div className="flex items-center gap-2 text-airbnb-gold font-bold text-sm group-hover:gap-3 transition-all">
                Publier une annonce
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Actions */}
        <div className="mt-12 text-center">
          <p className="text-xs font-medium text-gray-400">
            Déjà inscrit sur CoÉtudiant ?
            <button
              onClick={() => navigate('/auth')}
              className="ml-2 text-airbnb-green font-black hover:text-airbnb-dark transition-colors"
            >
              Se connecter
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}