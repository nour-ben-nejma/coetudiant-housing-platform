import { useState } from 'react';
import { Mail, Lock, LogIn, Chrome, Facebook } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { auth, googleProvider, facebookProvider } from '../firebase';
import { signInWithPopup } from 'firebase/auth';
interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    role: 'Etudiant' | 'Proprietaire' | 'Admin';
    name?: string;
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
      setError('Mot de passe trop court');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post<LoginResponse>(
        'http://localhost:3500/auth/login',
        { email: trimmedEmail, password },
        { headers: { 'Content-Type': 'application/json' } }
      );

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;

      if (response.data.user.role === 'Etudiant') navigate('/student/dashboard');
      else if (response.data.user.role === 'Proprietaire') navigate('/dashboard');
      else if (response.data.user.role === 'Admin') navigate('/admin/dashboard');
      else navigate('/');

    } catch (err: any) {
      if (err.response?.status === 401) setError('Identifiants incorrects.');
      else setError(err.response?.data?.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (providerName: string) => {
    setLoading(true);
    setError('');

    try {
      const provider = providerName === 'Google' ? googleProvider : facebookProvider;
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();

      const response = await axios.post<LoginResponse>(
        'http://localhost:3500/auth/login',
        { isFirebaseLogin: true, idToken },
        { headers: { 'Content-Type': 'application/json' } }
      );

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;

      if (response.data.user.role === 'Etudiant') navigate('/student');
      else if (response.data.user.role === 'Proprietaire') navigate('/dashboard');
      else if (response.data.user.role === 'Admin') navigate('/admin/dashboard');
      else navigate('/');

    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/popup-closed-by-user') {
        setError('Fenêtre de connexion fermée.');
      } else if (err.response?.status === 401 || err.response?.status === 404) {
        setError(`Compte ${providerName} introuvable sur notre plateforme. Veuillez vous inscrire.`);
      } else {
        setError(err.message || `Une erreur est survenue avec ${providerName}.`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      {/* Container type Modal Airbnb */}
      <div className="w-full max-w-lg border border-gray-200 rounded-2xl shadow-xl overflow-hidden bg-white">

        {/* Header Modal */}
        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-center relative">
          <h1 className="text-base font-bold text-gray-900">Connexion ou inscription</h1>
        </div>

        <div className="p-6 sm:p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 font-sans tracking-tight">
            Bienvenue sur CoEtudiant
          </h2>

          <form onSubmit={handleLogin} className="space-y-4">

            {/* Input Group Encased */}
            <div className="border border-gray-400 rounded-lg overflow-hidden focus-within:border-gray-900 focus-within:ring-1 focus-within:ring-gray-900 transition-shadow">

              <div className="relative border-b border-gray-400">
                <label className="absolute top-2 left-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@exemple.com"
                  className="w-full pt-6 pb-2 px-4 outline-none text-gray-900 bg-transparent placeholder-gray-300"
                  disabled={loading}
                />
              </div>

              <div className="relative">
                <label className="absolute top-2 left-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                  Mot de passe
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pt-6 pb-2 px-4 outline-none text-gray-900 bg-transparent placeholder-gray-300"
                  disabled={loading}
                />
              </div>

            </div>

            <p className="text-xs text-gray-500 mt-2 mb-4">
              En continuant, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
            </p>

            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm flex items-center gap-2 mb-4">
                <span className="font-bold">!</span> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-airbnb-green hover:bg-airbnb-dark text-white font-semibold py-3.5 rounded-lg transition-colors flex items-center justify-center gap-2 text-lg"
            >
              {loading ? 'Connexion en cours...' : 'Continuer'}
            </button>
          </form>

          {/* Séparateur */}
          <div className="flex items-center my-6">
            <div className="flex-1 border-t border-gray-300"></div>
            <span className="px-4 text-xs text-gray-500 font-medium bg-white">ou</span>
            <div className="flex-1 border-t border-gray-300"></div>
          </div>

          {/* Social Buttons */}
          <div className="space-y-4">
            <button
              onClick={() => handleSocialLogin('Google')}
              className="w-full flex items-center justify-between px-6 py-3 border border-gray-900 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Chrome className="w-5 h-5 text-gray-700" />
              <span className="font-semibold text-gray-900 flex-1 text-center">Continuer avec Google</span>
              <div className="w-5" /> {/* Empty div for balance */}
            </button>

            <button
              onClick={() => handleSocialLogin('Facebook')}
              className="w-full flex items-center justify-between px-6 py-3 border border-gray-900 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Facebook className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-gray-900 flex-1 text-center">Continuer avec Facebook</span>
              <div className="w-5" />
            </button>

            <button
              onClick={() => navigate('/roles')}
              className="w-full flex items-center justify-center px-6 py-3 border border-gray-900 rounded-lg hover:bg-gray-50 transition-colors mt-4"
            >
              <Mail className="w-5 h-5 text-gray-700 mr-2" />
              <span className="font-semibold text-gray-900">S'inscrire avec une adresse e-mail</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}