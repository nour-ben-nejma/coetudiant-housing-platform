import { GraduationCap, Home, Sparkles, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function RoleSelection() {
  const navigate = useNavigate();

  const handleSelect = (role: 'Etudiant' | 'Proprietaire') => {
    if (role === 'Etudiant') navigate('/StudentForm');
    else navigate('/ProprietaireForm');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 flex items-center justify-center p-4 pt-14">
      <div className="max-w-5xl w-full">
        
        {/* Header Section */}
        <header className="text-center mb-12">
          
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Choisissez votre profil
          </h1>
          <p className="text-gray-600 max-w-xl mx-auto">
            Sélectionnez le type de compte qui correspond à vos besoins
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">

          {/* Étudiant Card */}
          <div
            className="relative bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer border border-gray-100"
            onClick={() => handleSelect('Etudiant')}
          >
            {/* Background effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
            
            <div className="relative flex flex-col items-center text-center">
              {/* Icon Container */}
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full blur-md opacity-20 group-hover:opacity-30 transition-opacity duration-300" />
                <div className="relative w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
                  <GraduationCap className="w-10 h-10 text-white" />
                </div>
              </div>

              {/* Title */}
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Étudiant
              </h2>

              {/* Description */}
              <p className="text-gray-600 mb-6 text-sm leading-relaxed max-w-xs">
                Je cherche un logement à louer près de mon université
              </p>

              {/* Features */}
              <div className="space-y-2 mb-6 w-full max-w-xs">
                {[
                  "Recherche de logements",
                  "Filtres personnalisés",
                  "Contact direct",
                  "Notifications"
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 group-hover:bg-blue-50/50 transition-colors duration-200">
                    <div className="w-6 h-6 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-md flex items-center justify-center">
                      <Check className="w-3 h-3 text-blue-600" />
                    </div>
                    <span className="text-gray-700 text-sm font-medium text-left flex-1">{feature}</span>
                  </div>
                ))}
              </div>

              {/* Button */}
              <div className="relative w-full max-w-xs">
                <div className="relative px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-medium rounded-lg transition-all duration-300 group-hover:shadow-md group-hover:scale-[1.02]">
                  <span className="flex items-center justify-center gap-2 text-sm">
                    Continuer
                    <GraduationCap className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Propriétaire Card */}
          <div
            className="relative bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer border border-gray-100"
            onClick={() => handleSelect('Proprietaire')}
          >
            {/* Background effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />

            <div className="relative flex flex-col items-center text-center">
              {/* Icon Container */}
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full blur-md opacity-20 group-hover:opacity-30 transition-opacity duration-300" />
                <div className="relative w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
                  <Home className="w-10 h-10 text-white" />
                </div>
              </div>

              {/* Title */}
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Propriétaire
              </h2>

              {/* Description */}
              <p className="text-gray-600 mb-6 text-sm leading-relaxed max-w-xs">
                Je propose un logement à louer pour des étudiants
              </p>

              {/* Features */}
              <div className="space-y-2 mb-6 w-full max-w-xs">
                {[
                  "Publier des annonces",
                  "Gérer vos biens",
                  "Recevoir des demandes",
                  "Paiements sécurisés"
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 group-hover:bg-emerald-50/50 transition-colors duration-200">
                    <div className="w-6 h-6 bg-gradient-to-r from-emerald-100 to-teal-100 rounded-md flex items-center justify-center">
                      <Check className="w-3 h-3 text-emerald-600" />
                    </div>
                    <span className="text-gray-700 text-sm font-medium text-left flex-1">{feature}</span>
                  </div>
                ))}
              </div>

              {/* Button */}
              <div className="relative w-full max-w-xs">
                <div className="relative px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-medium rounded-lg transition-all duration-300 group-hover:shadow-md group-hover:scale-[1.02]">
                  <span className="flex items-center justify-center gap-2 text-sm">
                    Continuer
                    <Home className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Footer note */}
        <div className="text-center mt-8">
          <p className="text-gray-500 text-xs">
            Vous pourrez modifier votre profil ultérieurement dans les paramètres
          </p>
        </div>
      </div>
    </div>
  );
}