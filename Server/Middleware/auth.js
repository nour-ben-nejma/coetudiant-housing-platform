// Server/middleware/auth.js
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'votre_clé_secrète_super_sécurisée';

const auth = (req, res, next) => {
  try {
    console.log('\n🔍 [AUTH] === DÉBUT VÉRIFICATION TOKEN ===');
    console.log('🔍 [AUTH] URL:', req.url);
    console.log('🔍 [AUTH] Méthode:', req.method);
    
    // === EXCLURE LES ROUTES PUBLIQUES ===
    const publicRoutes = [
      '/auth/login',
      'auth/registration/proprietaire',
      '/auth/forgot-password',
      '/auth/reset-password'
    ];
    
    // Vérifier si la route est publique
    if (publicRoutes.some(route => req.url.startsWith(route))) {
      console.log('✅ [AUTH] Route publique détectée - authentification contournée');
      console.log('✅ [AUTH] === FIN (ROUTE PUBLIQUE) ===\n');
      return next(); // Passer au prochain middleware sans vérifier le token
    }
    
    // === VÉRIFICATION DU TOKEN POUR LES ROUTES PROTÉGÉES ===
    // Récupérer le token depuis plusieurs sources
    const authHeader = req.headers.authorization || 
                      req.header('Authorization') || 
                      req.headers.Authorization;
    
    console.log('🔍 [AUTH] Authorization Header:', authHeader ? 'Présent' : 'Absent');
    
    if (!authHeader) {
      console.log('❌ [AUTH] Pas d\'en-tête Authorization');
      return res.status(401).json({
        success: false,
        message: 'Token d\'authentification manquant'
      });
    }
    
    if (!authHeader.startsWith('Bearer ')) {
      console.log('❌ [AUTH] Format incorrect - doit commencer par "Bearer "');
      return res.status(401).json({
        success: false,
        message: 'Format de token incorrect. Utilisez: Bearer <token>'
      });
    }
    
    const token = authHeader.replace('Bearer ', '');
    
    if (!token || token === 'null' || token === 'undefined') {
      console.log('❌ [AUTH] Token vide après extraction');
      return res.status(401).json({
        success: false,
        message: 'Token d\'authentification manquant'
      });
    }

    console.log('🔍 [AUTH] Token (longueur):', token.length, 'caractères');
    
    try {
      // Vérifier et décoder le token
      const decoded = jwt.verify(token, JWT_SECRET);
      
      console.log('✅ [AUTH] Token JWT valide');
      console.log('🔍 [AUTH] Token décodé - Clés:', Object.keys(decoded));
      console.log('🔍 [AUTH] Token décodé - Contenu:', {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
        exp: decoded.exp ? new Date(decoded.exp * 1000).toISOString() : null,
        iat: decoded.iat ? new Date(decoded.iat * 1000).toISOString() : null
      });
      
      // Vérifier l'expiration
      if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
        console.log('❌ [AUTH] Token expiré');
        return res.status(401).json({
          success: false,
          message: 'Token expiré. Veuillez vous reconnecter.'
        });
      }
      
      // Extraire le userId (supporte différents formats)
      const userId = decoded.userId || decoded.id || decoded._id || decoded.sub;
      
      if (!userId) {
        console.log('❌ [AUTH] Aucun ID utilisateur trouvé dans le token');
        console.log('❌ [AUTH] Contenu complet du token:', decoded);
        return res.status(401).json({
          success: false,
          message: 'Token invalide: ID utilisateur manquant',
          debug: process.env.NODE_ENV === 'development' ? {
            tokenKeys: Object.keys(decoded),
            tokenContent: decoded
          } : undefined
        });
      }

      // Ajouter l'utilisateur à l'objet req
      req.user = {
        _id: userId,
        id: userId,
        userId: userId,
        email: decoded.email || null,
        role: decoded.role || null
      };
      
      req.userId = userId.toString();
      req.token = token;
      req.decodedToken = decoded;
      
      console.log(`✅ [AUTH] Authentification réussie pour userId: ${userId}`);
      console.log('✅ [AUTH] req.user:', req.user);
      console.log('✅ [AUTH] === FIN VÉRIFICATION TOKEN ===\n');
      
      next();
    } catch (jwtError) {
      console.error('💥 [AUTH] Erreur JWT:', jwtError.name, '-', jwtError.message);
      
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token expiré. Veuillez vous reconnecter.'
        });
      }
      
      if (jwtError.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: 'Token JWT invalide',
          error: process.env.NODE_ENV === 'development' ? jwtError.message : undefined
        });
      }
      
      throw jwtError;
    }
    
  } catch (error) {
    console.error('💥 [AUTH] Erreur d\'authentification non-gérée:', error.message);
    console.error('💥 [AUTH] Stack trace:', error.stack);
    
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'authentification',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export default auth;