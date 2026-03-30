import { useState, useEffect } from 'react';
import { Home, CreditCard, Lock, MapPin, Eye, EyeOff, Mail, Chrome, Facebook } from 'lucide-react';
import { auth, googleProvider, facebookProvider } from '../firebase';
import { signInWithPopup } from 'firebase/auth';

export default function ProprietaireForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSocialLogin, setIsSocialLogin] = useState(false);
  const [socialProvider, setSocialProvider] = useState('');
  const [socialToken, setSocialToken] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    birthDate: '',
    cin: '',
    password: '',
    confirmPassword: '',
    city: '',
    homesId: '',
    verificationCode: '', // Nouveau champ
  });

  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Timer pour renvoyer le code
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendTimer > 0) {
      timer = setInterval(() => setResendTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [resendTimer]);

  const handleSendOTP = async () => {
    if (!formData.email) {
      setError('Veuillez saisir votre email avant de demander un code');
      return;
    }
    setError('');
    setSendingOtp(true);
    try {
      const response = await fetch("http://localhost:3500/auth/send-otp", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email.toLowerCase() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Erreur lors de l’envoi');

      setOtpSent(true);
      setResendTimer(60);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (formData.password !== formData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://localhost:3500/auth/registration/proprietaire", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phoneNumber: formData.phoneNumber,
          birthDate: formData.birthDate,
          cin: formData.cin,
          password: formData.password,
          city: formData.city,
          verificationCode: formData.verificationCode,
          isFirebaseLogin: isSocialLogin,
          idToken: socialToken
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erreur lors de l'inscription");
      }

      setSuccess(true);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        birthDate: '',
        cin: '',
        password: '',
        confirmPassword: '',
        city: '',
        homesId: '',
        verificationCode: ''
      });
      setOtpSent(false);
    }
    catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Une erreur inattendue s'est produite");
      }
    }
    finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (providerName: string) => {
    try {
      setError('');
      const provider = providerName === 'Google' ? googleProvider : facebookProvider;
      const result = await signInWithPopup(auth, provider);

      const socialEmail = result.user.email;
      if (!socialEmail) {
        throw new Error("Impossible de récupérer l'email via " + providerName);
      }

      // Extraction du nom
      const displayName = result.user.displayName || '';
      const nameParts = displayName.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
      const token = await result.user.getIdToken();

      setIsSocialLogin(true);
      setSocialProvider(providerName);
      setSocialToken(token);
      setFormData(prev => ({
        ...prev,
        email: socialEmail,
        firstName: prev.firstName || firstName,
        lastName: prev.lastName || lastName,
        password: 'SocialLoginPassword123!',
        confirmPassword: 'SocialLoginPassword123!',
        verificationCode: '000000'
      }));
    } catch (err: any) {
      console.error(err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message || `Une erreur est survenue lors de la connexion ${providerName}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">

          <div className="bg-airbnb-green px-8 py-10 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-sm rounded-full mb-4">
              <Home className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Profil Propriétaire</h1>
            <p className="text-gray-100 text-base">Gérez vos propriétés en toute sérénité</p>
          </div>

          <div className="px-8 py-10">
            {error && (
              <div className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-800 px-6 py-4 rounded-r-lg flex items-start gap-3">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-xs font-bold mt-0.5">!</div>
                <div className="flex-1">{error}</div>
              </div>
            )}

            {success && (
              <div className="mb-6 bg-green-50 border-l-4 border-green-500 text-green-800 px-6 py-4 rounded-r-lg flex items-start gap-3">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs font-bold mt-0.5">✓</div>
                <div className="flex-1">Inscription réussie ! Votre profil a été créé avec succès.</div>
              </div>
            )}

            {/* Social Buttons (Hidden if already continuing with Social) */}
            {!isSocialLogin ? (
              <>
                <div className="space-y-4 mb-8">
                  <button
                    type="button"
                    onClick={() => handleSocialLogin('Google')}
                    className="w-full flex items-center justify-between px-6 py-3 border border-gray-900 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Chrome className="w-5 h-5 text-gray-700" />
                    <span className="font-semibold text-gray-900 flex-1 text-center">S'inscrire avec Google</span>
                    <div className="w-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSocialLogin('Facebook')}
                    className="w-full flex items-center justify-between px-6 py-3 border border-gray-900 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Facebook className="w-5 h-5 text-blue-600" />
                    <span className="font-semibold text-gray-900 flex-1 text-center">S'inscrire avec Facebook</span>
                    <div className="w-5" />
                  </button>
                </div>

                <div className="flex items-center my-8">
                  <div className="flex-1 border-t border-gray-300"></div>
                  <span className="px-4 text-xs text-gray-500 font-medium bg-white uppercase tracking-wide">Ou avec un e-mail</span>
                  <div className="flex-1 border-t border-gray-300"></div>
                </div>
              </>
            ) : (
              <div className="mb-8 p-4 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {socialProvider === 'Google' ? <Chrome className="w-6 h-6 text-gray-700" /> : <Facebook className="w-6 h-6 text-blue-600" />}
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Connecté via {socialProvider}</p>
                    <p className="text-xs text-gray-500">{formData.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSocialLogin(false)}
                  className="text-sm font-medium text-airbnb-green hover:underline"
                >
                  Modifier
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-airbnb-green text-white flex items-center justify-center text-xs font-bold">1</div>
                  Informations personnelles
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Prénom</label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition outline-none"
                      placeholder="Flen"
                    />
                  </div>

                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nom</label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition outline-none"
                      placeholder="Fouleni"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-airbnb-green" />
                  Coordonnées
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  {!isSocialLogin && (
                    <div className="flex flex-col gap-2">
                      <label className="block text-sm font-medium text-gray-700">Adresse email</label>
                      <div className="flex gap-2">
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          disabled={otpSent}
                          required
                          className={`flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition outline-none ${otpSent ? 'bg-gray-50 text-gray-400' : ''}`}
                          placeholder="flen.fouleni@email.com"
                        />
                        {!otpSent ? (
                          <button
                            type="button"
                            onClick={handleSendOTP}
                            disabled={sendingOtp || !formData.email}
                            className="px-4 py-3 bg-airbnb-green text-white font-bold text-xs rounded-xl hover:bg-airbnb-dark disabled:opacity-50 transition-all whitespace-nowrap"
                          >
                            {sendingOtp ? 'Envoi...' : 'Vérifier'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => { setOtpSent(false); setFormData(p => ({ ...p, verificationCode: '' })) }}
                            className="px-4 py-3 bg-gray-100 text-gray-500 font-bold text-xs rounded-xl hover:bg-gray-200 transition-all"
                          >
                            Modifier
                          </button>
                        )}
                      </div>
                      {otpSent && (
                        <div className="mt-3 bg-blue-50 p-4 rounded-xl border border-blue-100 animate-in fade-in slide-in-from-top-2 text-left">
                          <label className="block text-xs font-bold text-blue-800 uppercase tracking-widest mb-2">Code reçu par email</label>
                          <input
                            type="text"
                            name="verificationCode"
                            value={formData.verificationCode}
                            onChange={handleChange}
                            required
                            maxLength={6}
                            className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-mono text-center text-lg tracking-[1em]"
                            placeholder="000000"
                          />
                          <p className="mt-2 text-[10px] text-blue-600 font-medium">
                            {resendTimer > 0
                              ? `Renvoyer le code dans ${resendTimer}s`
                              : <button type="button" onClick={handleSendOTP} className="underline hover:text-blue-800">Renvoyer le code maintenant</button>
                            }
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  <div className={`relative ${isSocialLogin ? "col-span-2 md:col-span-1" : ""}`}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition outline-none"
                      placeholder="+216 XX XXX XXX"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-airbnb-green" />
                  Identification
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date de naissance</label>
                    <input
                      type="date"
                      name="birthDate"
                      value={formData.birthDate}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition outline-none"
                    />
                  </div>

                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Numéro CIN</label>
                    <input
                      type="text"
                      name="cin"
                      value={formData.cin}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition outline-none"
                      placeholder="AB123456"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-airbnb-green" />
                  Localisation {!isSocialLogin && '& Sécurité'}
                </h3>

                <div className="grid md:grid-cols-2 gap-6">
                  {!isSocialLogin && (
                    <>
                      <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Mot de passe</label>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition outline-none pr-10"
                            placeholder="••••••••"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition"
                          >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>

                      <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Confirmer le mot de passe</label>
                        <div className="relative">
                          <input
                            type={showConfirm ? "text" : "password"}
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition outline-none pr-10"
                            placeholder="••••••••"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirm(!showConfirm)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition"
                          >
                            {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  <div className={`relative ${isSocialLogin ? "col-span-2 md:col-span-1" : ""}`}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ville</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition outline-none"
                      placeholder="Bizerte"
                    />
                  </div>
                </div>
              </div>
              <div className="pt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-airbnb-green hover:bg-airbnb-dark text-white font-semibold flex items-center justify-center h-14 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Inscription en cours...
                    </span>
                  ) : (
                    "Créer mon profil propriétaire"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="text-center mt-8 text-sm text-gray-600">
          <p>Vous avez déjà un compte ? <a href="/login" className="text-airbnb-green hover:text-airbnb-dark font-semibold">Se connecter</a></p>
        </div>
      </div>
    </div>
  );
}
