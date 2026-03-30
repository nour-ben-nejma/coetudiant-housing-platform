import React, { useState, useEffect } from 'react';
import { Lock, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!resetToken) {
      setError("Le jeton de réinitialisation est manquant. Veuillez recommencer la procédure.");
    }
  }, [resetToken]);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('http://localhost:3500/auth/reset-password', {
        resetToken,
        newPassword: password
      });

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/auth');
        }, 3000);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-lg border border-gray-200 rounded-2xl shadow-xl overflow-hidden bg-white">
        
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-center relative">
          <h1 className="text-base font-bold text-gray-900">
            Nouveau mot de passe
          </h1>
        </div>

        <div className="p-6 sm:p-8">
          {success ? (
            <div className="text-center py-8">
              <div className="flex justify-center mb-4">
                <CheckCircle2 className="w-16 h-16 text-airbnb-green" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Mot de passe mis à jour !
              </h2>
              <p className="text-gray-600 mb-6">
                Votre mot de passe a été réinitialisé avec succès. Vous allez être redirigé vers la page de connexion.
              </p>
              <button 
                onClick={() => navigate('/auth')}
                className="w-full bg-airbnb-green text-white font-semibold py-3.5 rounded-lg"
              >
                Aller à la connexion
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2 font-sans tracking-tight">
                Choisissez un nouveau mot de passe
              </h2>
              <p className="text-gray-600 mb-6 text-sm">
                Assurez-vous qu'il est complexe pour bien sécuriser votre compte.
              </p>

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="border border-gray-400 rounded-lg overflow-hidden focus-within:border-gray-900 focus-within:ring-1 focus-within:ring-gray-900 transition-shadow">
                  
                  <div className="relative border-b border-gray-400">
                    <label className="absolute top-2 left-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                      Nouveau mot de passe
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pt-6 pb-2 px-4 outline-none text-gray-900 bg-transparent placeholder-gray-300"
                      disabled={loading || !resetToken}
                    />
                  </div>

                  <div className="relative">
                    <label className="absolute top-2 left-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                      Confirmer le mot de passe
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pt-6 pb-2 px-4 outline-none text-gray-900 bg-transparent placeholder-gray-300"
                      disabled={loading || !resetToken}
                    />
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                    <span className="font-bold">!</span> {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !resetToken}
                  className="w-full bg-airbnb-green hover:bg-airbnb-dark text-white font-semibold py-3.5 rounded-lg transition-colors flex items-center justify-center gap-2 text-lg"
                >
                  {loading ? 'Mise à jour...' : 'Réinitialiser le mot de passe'}
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/auth')}
                  className="w-full text-gray-600 text-sm font-semibold hover:underline mt-2"
                >
                  Annuler
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
