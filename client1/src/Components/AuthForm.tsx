import { useState } from 'react';
import { Home, Mail, Lock, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AddHouse from './AddHouse';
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
      const response = await axios.post<LoginResponse>('http://localhost:3500/auth/login', {
        email: trimmedEmail,
        password,
      });
      
      // Sauvegarder le token et les infos utilisateur
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      // Rediriger selon le rôle
      if (response.data.user.role === 'Etudiant') {
        navigate('/dashboard-etudiant');
      } else if (response.data.user.role === 'Proprietaire') {
        navigate('/AddHouse');
      } else {
        // Fallback vers une page par défaut si le rôle n'est pas reconnu
        navigate('/dashboard');
      }
      
    } catch (err: any) {
      setError(err.response?.data?.message || 'Email ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  const goToSignUp = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-pink-50 flex items-center justify-center p-4">
      {/* Fond doux avec forme arrondie */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-sky-200 rounded-full blur-3xl opacity-30 -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-pink-200 rounded-full blur-3xl opacity-30 translate-x-1/3 translate-y-1/3"></div>

      <div className="bg-white rounded-3xl shadow-lg w-full max-w-md p-8 border border-gray-100">
        {/* Logo + Titre */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-sky-400 to-pink-400 rounded-2xl mb-4 shadow-md">
            <Home className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            Trouve ton <span className="text-sky-600">chez-toi</span>
          </h1>
          <p className="text-gray-500 text-sm mt-1">Connexion étudiant ou propriétaire</p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleLogin} className="space-y-5">
          {/* Email */}
          <div>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tonemail@etudiant.fr"
                className="w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-all text-gray-800 placeholder-gray-400"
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
                className="w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-all text-gray-800 placeholder-gray-400"
                disabled={loading}
              />
            </div>
          </div>

          {/* Erreur */}
          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm border border-red-200 flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          {/* Bouton Connexion */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-sky-500 to-pink-500 hover:from-sky-600 hover:to-pink-600 text-white font-bold py-3.5 rounded-xl transition-all duration-200 transform hover:scale-[1.01] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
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
            Pas de compte ?{' '}
            <button
              onClick={goToSignUp}
              className="font-semibold text-sky-600 hover:text-sky-700 underline-offset-2 hover:underline"
            >
              Choisis ton rôle
            </button>
          </p>
        </div>

        {/* Mini indicateur de rôles */}
        <div className="flex justify-center gap-6 mt-8 text-xs text-gray-500">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center mb-1">
              <svg className="w-6 h-6 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
              </svg>
            </div>
            <span>Étudiant</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center mb-1">
              <Home className="w-6 h-6 text-pink-600" />
            </div>
            <span>Propriétaire</span>
          </div>
        </div>
      </div>
    </div>
  );
}