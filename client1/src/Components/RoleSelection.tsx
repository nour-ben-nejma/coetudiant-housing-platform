import { GraduationCap, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function RoleSelection() {
  const navigate = useNavigate();

  const handleSelect = (role: 'Etudiant' | 'Proprietaire') => {
    if (role === 'Etudiant') navigate('/StudentForm');
    else navigate('/ProprietaireForm');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 pt-14">
      <div className="max-w-4xl w-full">
        
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Bienvenue !
          </h1>
          <p className="text-xl text-gray-600">
            Choisissez votre profil pour continuer
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-6">

          {/* Étudiant */}
          <div
            className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer border border-gray-200"
            onClick={() => handleSelect('Etudiant')}
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors">
                <GraduationCap className="w-12 h-12 text-blue-600 group-hover:text-white transition-colors" />
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Étudiant
              </h2>

              <p className="text-gray-600 mb-6">
                Je cherche un logement à louer près de mon université
              </p>

              <div className="space-y-2 text-sm text-gray-600 mb-8">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <span>Recherche de logements</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <span>Filtres personnalisés</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <span>Contact direct</span>
                </div>
              </div>

              <div className="w-full max-w-xs px-6 py-3 bg-blue-600 text-white hover:bg-blue-700 font-semibold rounded-lg transition-colors">
                Continuer en tant qu'étudiant
              </div>
            </div>
          </div>

          {/* Propriétaire */}
          <div
            className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer border border-gray-200"
            onClick={() => handleSelect('Proprietaire')}
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 group-hover:bg-green-600 transition-colors">
                <Home className="w-12 h-12 text-green-600 group-hover:text-white transition-colors" />
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Propriétaire
              </h2>

              <p className="text-gray-600 mb-6">
                Je propose un logement à louer pour des étudiants
              </p>

              <div className="space-y-2 text-sm text-gray-600 mb-8">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  <span>Publier des annonces</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  <span>Gérer vos biens</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  <span>Recevoir des demandes</span>
                </div>
              </div>

              <div className="w-full max-w-xs px-6 py-3 bg-green-600 text-white hover:bg-green-700 font-semibold rounded-lg transition-colors">
                Continuer en tant que propriétaire
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
