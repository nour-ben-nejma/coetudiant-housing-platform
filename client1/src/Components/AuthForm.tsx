import { useState } from 'react';
import { Home, Mail, Lock, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    role: 'Etudiant' | 'Proprietaire';
  };
}

export default function AuthForm() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Veuillez entrer votre email');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError("Email invalide");
      return;
    }
    if (password.length < 6) {
      setError('Mot de passe trop court (6 caractères min)');
      return;
    }

    setLoading(true);
    try {
      console.log('🔄 Tentative de connexion avec:', {
        email: trimmedEmail,
        passwordLength: password.length
      });

      const response = await axios.post<LoginResponse>(
        'http://localhost:3500/auth/login',
        {
          email: trimmedEmail,
          password: password
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('✅ Réponse reçue:', response.data);

      // Sauvegarder le token et les infos utilisateur
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      // Configurer axios pour les futurs appels API
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;

      console.log('🔑 Token sauvegardé:', response.data.token.substring(0, 20) + '...');
      console.log('👤 Utilisateur:', response.data.user);

      // Rediriger selon le rôle
      if (response.data.user.role === 'Etudiant') {
        navigate('/student/dashboard');
      } else if (response.data.user.role === 'Proprietaire') {
        navigate('/dashboard');
      } else {
        navigate('/dashboard');
      }

    } catch (err: any) {
      console.error('❌ Erreur complète:', err);
      console.error('📊 Données erreur:', err.response?.data);
      console.error('📊 Status erreur:', err.response?.status);
      console.error('📊 Headers erreur:', err.response?.headers);

      // Message d'erreur plus spécifique
      if (err.response?.status === 401) {
        setError('Identifiants incorrects. Vérifiez votre email et mot de passe.');
      } else if (err.response?.status === 400) {
        setError('Données invalides envoyées au serveur.');
      } else if (err.response?.status === 500) {
        setError('Erreur serveur. Veuillez réessayer plus tard.');
      } else if (!err.response) {
        setError('Impossible de joindre le serveur. Vérifiez votre connexion.');
      } else {
        setError(err.response?.data?.message || 'Une erreur est survenue');
      }
    } finally {
      setLoading(false);
    }
  };
  const goToSignUp = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 flex items-center justify-center p-4 pt-14">
      {/* Fond doux */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-blue-200 rounded-full blur-2xl opacity-20 -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-indigo-200 rounded-full blur-2xl opacity-20 translate-x-1/3 translate-y-1/3"></div>

      <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg w-full max-w-md p-8 border border-white/50">
        {/* Logo + Titre */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl mb-4 shadow-md">
            <Home className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Connexion à <span className="bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">CoEtudiant</span>
          </h1>
          <p className="text-gray-600 text-sm">Accédez à votre espace personnel</p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleLogin} className="space-y-4">
          {/* Email */}
          <div>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@exemple.com"
                className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all text-gray-800 placeholder-gray-400 bg-white/50"
                disabled={loading}
              />
            </div>
          </div>

          {/* Mot de passe */}
          <div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all text-gray-800 placeholder-gray-400 bg-white/50"
                disabled={loading}
              />
            </div>
          </div>

          {/* Erreur */}
          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm border border-red-200 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          {/* Bouton Connexion */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 transform hover:scale-[1.01] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
          >
            {loading ? (
              <>Connexion...</>
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                Se connecter
              </>
            )}
          </button>
        </form>

        {/* Lien inscription */}
        <div className="mt-6 text-center">
          <p className="text-gray-600 text-sm">
            Pas encore de compte ?{' '}
            <button
              onClick={goToSignUp}
              className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
            >
              Choisir mon rôle
            </button>
          </p>
        </div>

        {/* Séparateur */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">Ou choisir un rôle</span>
          </div>
        </div>

        {/* Indicateur de rôles */}
        <div className="flex justify-center gap-6 text-sm text-gray-600">
          <div
            className="flex flex-col items-center cursor-pointer hover:scale-105 transition-transform duration-200"
            onClick={() => navigate('/')}
          >
            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-full flex items-center justify-center mb-2 shadow-sm">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
              </svg>
            </div>
            <span className="font-medium">Étudiant</span>
          </div>
          <div
            className="flex flex-col items-center cursor-pointer hover:scale-105 transition-transform duration-200"
            onClick={() => navigate('/')}
          >
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full flex items-center justify-center mb-2 shadow-sm">
              <Home className="w-6 h-6 text-emerald-600" />
            </div>
            <span className="font-medium">Propriétaire</span>
          </div>
        </div>
      </div>
    </div>
  );
}