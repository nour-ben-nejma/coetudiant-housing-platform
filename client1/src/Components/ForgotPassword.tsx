import React, { useState } from 'react';
import { Mail, ArrowLeft, KeyRound, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: Email, 2: OTP
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:3500/auth/forgot-password', { email });
      if (response.data.success) {
        setMessage('Un code de vérification a été envoyé à votre adresse email.');
        setStep(2);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Une erreur est survenue lors de l'envoi du code.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:3500/auth/verify-otp-reset', { email, code: otp });
      if (response.data.success) {
        // Rediriger vers la page de réinitialisation avec le token
        navigate(`/reset-password?token=${response.data.resetToken}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Code invalide ou expiré.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-lg border border-gray-200 rounded-2xl shadow-xl overflow-hidden bg-white">
        
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between relative">
          <button 
            onClick={() => step === 1 ? navigate('/auth') : setStep(1)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-base font-bold text-gray-900 absolute left-1/2 -translate-x-1/2">
            Mot de passe oublié
          </h1>
          <div className="w-9" /> {/* Spacer */}
        </div>

        <div className="p-6 sm:p-8">
          {step === 1 ? (
            <>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2 font-sans tracking-tight">
                Retrouvez votre compte
              </h2>
              <p className="text-gray-600 mb-6 text-sm">
                Entrez votre adresse e-mail pour recevoir un code de réinitialisation.
              </p>

              <form onSubmit={handleSendOTP} className="space-y-4">
                <div className="border border-gray-400 rounded-lg overflow-hidden focus-within:border-gray-900 focus-within:ring-1 focus-within:ring-gray-900 transition-shadow">
                  <div className="relative">
                    <label className="absolute top-2 left-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nom@exemple.com"
                      className="w-full pt-6 pb-2 px-4 outline-none text-gray-900 bg-transparent placeholder-gray-300"
                      disabled={loading}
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
                  disabled={loading}
                  className="w-full bg-airbnb-green hover:bg-airbnb-dark text-white font-semibold py-3.5 rounded-lg transition-colors flex items-center justify-center gap-2 text-lg"
                >
                  {loading ? 'Envoi en cours...' : 'Envoyer le code'}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="flex justify-center mb-4">
                <div className="bg-green-100 p-3 rounded-full">
                  <KeyRound className="w-8 h-8 text-airbnb-green" />
                </div>
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2 text-center font-sans tracking-tight">
                Vérifiez votre boîte mail
              </h2>
              <p className="text-gray-600 mb-6 text-center text-sm">
                Nous avons envoyé un code à 6 chiffres à <span className="font-semibold">{email}</span>.
              </p>

              <form onSubmit={handleVerifyOTP} className="space-y-4">
                <div className="border border-gray-400 rounded-lg overflow-hidden focus-within:border-gray-900 focus-within:ring-1 focus-within:ring-gray-900 transition-shadow">
                  <div className="relative">
                    <label className="absolute top-2 left-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                      Code de vérification
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="000000"
                      className="w-full pt-6 pb-2 px-4 outline-none text-gray-900 bg-transparent placeholder-gray-300 tracking-[0.5em] text-center text-xl font-bold"
                      disabled={loading}
                    />
                  </div>
                </div>

                {message && (
                  <div className="bg-green-50 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> {message}
                  </div>
                )}

                {error && (
                  <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                    <span className="font-bold">!</span> {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-airbnb-green hover:bg-airbnb-dark text-white font-semibold py-3.5 rounded-lg transition-colors flex items-center justify-center gap-2 text-lg"
                >
                  {loading ? 'Vérification...' : 'Vérifier le code'}
                </button>

                <button
                  type="button"
                  onClick={handleSendOTP}
                  disabled={loading}
                  className="w-full text-gray-600 text-sm font-semibold hover:underline mt-2"
                >
                  Renvoyer le code
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
