import express from 'express';
import Home from '../Models/Home.js';
import Etudiant from '../Models/Etudiant.js';
import authMiddleware from '../Middleware/auth.js';

const router = express.Router();

const searchSmart = async (req, res) => {
    try {
        console.log("🔍 [SMART SEARCH] Début de la recherche intelligente");

        // 1. Vérification authentification
        if (!req.user || !req.user.userId) {
            return res.status(401).json({ success: false, error: "Utilisateur non authentifié" });
        }

        const etudiant = await Etudiant.findOne({ userId: req.user.userId });
        if (!etudiant) {
            return res.status(404).json({ success: false, error: "Profil étudiant non trouvé" });
        }

        const { faculte, preferences } = etudiant;

        // Préférences sécurisées avec valeurs par défaut
        const safePreferences = {
            budgetMax: preferences?.budgetMax || 1000,
            distanceMax: preferences?.distanceMax || 20,
            chambresMin: preferences?.chambresMin || 1,
            typeLogement: (preferences?.typeLogement && preferences.typeLogement.length > 0)
                ? preferences.typeLogement
                : ['Studio', 'Appartement', 'Colocation', 'Maison']
        };

        console.log(`📍 Faculté: ${faculte?.nom || 'Non définie'}`);
        console.log(`💰 Budget max: ${safePreferences.budgetMax} DT`);
        console.log(`📏 Distance max: ${safePreferences.distanceMax} km`);
        console.log(`🛏️ Chambres min: ${safePreferences.chambresMin}`);
        console.log(`🏠 Types préférés: ${safePreferences.typeLogement.join(', ')}`);

        let candidates = [];

        // 2. Récupération des candidats (priorité géolocalisation)
        if (faculte?.coords && faculte.coords.length === 2) {
            try {
                const geoCandidates = await Home.aggregate([
                    {
                        $geoNear: {
                            near: { type: "Point", coordinates: faculte.coords },
                            distanceField: "distance",
                            maxDistance: safePreferences.distanceMax * 2000, // un peu plus large pour avoir du choix
                            spherical: true,
                            query: { statut: "disponible" },
                            key: "localisation"
                        }
                    },
                    { $limit: 100 }
                ]);
                console.log(`📡 Candidats géolocalisés: ${geoCandidates.length}`);
                candidates = geoCandidates;
            } catch (err) {
                console.error("⚠️ Erreur géolocalisation:", err.message);
            }
        }

        // Fallback : recherche par ville
        if (candidates.length < 15 && faculte?.ville) {
            const ville = extractCityFromFaculte(faculte.nom) || faculte.ville;
            const existingIds = candidates.map(c => c._id);
            const cityCandidates = await Home.find({
                statut: "disponible",
                'adresse.ville': { $regex: ville, $options: 'i' },
                _id: { $nin: existingIds }
            }).limit(50).lean();

            cityCandidates.forEach(c => c.distance = 15000); // distance fictive moyenne
            candidates.push(...cityCandidates);
            console.log(`🏙️ Candidats ajoutés par ville (${ville}): ${cityCandidates.length}`);
        }

        // Fallback ultime : tous les logements disponibles
        if (candidates.length === 0) {
            console.log("⚠️ Aucun résultat local → fallback global");
            const global = await Home.find({ statut: "disponible" }).limit(50).lean();
            global.forEach(c => c.distance = 30000); // considéré loin
            candidates = global;
        }

        // 3. Scoring STRICT : 100% seulement si correspondance parfaite
        const scoredHomes = candidates.map(home => {
            let score = 0;
            const reasons = [];
            let isPerfect = true; // deviendra false dès qu'un critère n'est pas idéal

            const distKm = (home.distance || 30000) / 1000;

            // === 1. Prix (35 points max) ===
            if (home.prix <= safePreferences.budgetMax * 0.9) {
                score += 35;
                reasons.push("Prix idéal");
            } else if (home.prix <= safePreferences.budgetMax) {
                score += 28;
                reasons.push("Prix dans le budget");
                isPerfect = false;
            } else if (home.prix <= safePreferences.budgetMax * 1.2) {
                score += 15;
                reasons.push("Prix légèrement élevé");
                isPerfect = false;
            } else {
                score += 5;
                reasons.push("Hors budget");
                isPerfect = false;
            }

            // === 2. Distance (40 points max) ===
            if (distKm <= 1) {
                score += 40;
                reasons.push("À moins de 1km de la faculté");
            } else if (distKm <= 3) {
                score += 35;
                reasons.push(`Très proche (${distKm.toFixed(1)}km)`);
            } else if (distKm <= safePreferences.distanceMax) {
                score += 25;
                reasons.push(`À ${distKm.toFixed(1)}km`);
                isPerfect = false;
            } else if (distKm <= safePreferences.distanceMax * 2) {
                score += 10;
                isPerfect = false;
            } else {
                score += 0;
                reasons.push(`Trop loin (${distKm.toFixed(1)}km)`);
                isPerfect = false;
            }

            // === 3. Type de logement (15 points) ===
            if (safePreferences.typeLogement.includes(home.type)) {
                score += 15;
                reasons.push(`Type parfait: ${home.type}`);
            } else {
                score += 0;
                reasons.push(`Type non préféré`);
                isPerfect = false;
            }

            // === 4. Chambres (10 points) ===
            if (home.nombreChambres > safePreferences.chambresMin) {
                score += 10;
                reasons.push("Plus de chambres que demandé");
            } else if (home.nombreChambres === safePreferences.chambresMin) {
                score += 8;
                reasons.push("Nombre de chambres exact");
            } else {
                score += 0;
                reasons.push("Pas assez de chambres");
                isPerfect = false;
            }

            // Bonus mineurs (ne comptent pas pour la perfection)
            if (home.surface >= 40) score += 3;
            if (home.surface >= 60) score += 2;

            // === Finalisation du score ===
            let finalScore = Math.round(score);

            if (isPerfect && finalScore >= 95) {
                finalScore = 100;
                reasons.unshift("🏆 Correspondance parfaite !");
            } else {
                finalScore = Math.min(finalScore, 99); // Jamais 100 si pas parfait
            }

            if (reasons.length === 0) reasons.push("Correspondance partielle");

            return {
                ...home,
                matchScore: finalScore,
                matchReasons: reasons
            };
        });

        // 4. Tri et limite
        scoredHomes.sort((a, b) => b.matchScore - a.matchScore);
        const topHomes = scoredHomes.slice(0, 30);

        // 5. Populate proprietaireId
        const finalIds = topHomes.map(h => h._id);
        const populatedHomes = await Home.find({ _id: { $in: finalIds } })
            .populate('proprietaireId', '-password')
            .lean();

        // Réassocier scores et raisons
        const finalResponse = populatedHomes.map(home => {
            const match = topHomes.find(t => t._id.toString() === home._id.toString());
            return {
                ...home,
                matchScore: match?.matchScore || 0,
                matchReasons: match?.matchReasons || []
            };
        });

        const bestScore = finalResponse[0]?.matchScore || 0;
        console.log(`✅ Recherche terminée: ${finalResponse.length} résultats (meilleur: ${bestScore}%)`);

        return res.json({
            success: true,
            count: finalResponse.length,
            data: finalResponse,
            message: "Recherche intelligente terminée"
        });

    } catch (err) {
        console.error("❌ ERREUR SMART SEARCH:", err);
        return res.status(500).json({ success: false, error: "Erreur serveur interne" });
    }
};

// Fonction utilitaire pour extraire la ville à partir du nom de faculté
function extractCityFromFaculte(faculteNom) {
    if (!faculteNom) return null;
    const cityPatterns = {
        'tunis': ['Tunis', 'Ariana', 'Ben Arous', 'Manouba'],
        'sousse': ['Sousse', 'Monastir', 'Mahdia'],
        'sfax': ['Sfax'],
        'nabeul': ['Nabeul', 'Hammamet'],
        'bizerte': ['Bizerte'],
        'gabes': ['Gabès'],
        'gafsa': ['Gafsa'],
        'kairouan': ['Kairouan']
    };
    const lower = faculteNom.toLowerCase();
    for (const [key, cities] of Object.entries(cityPatterns)) {
        if (lower.includes(key)) return cities[0];
        for (const city of cities) {
            if (lower.includes(city.toLowerCase())) return city;
        }
    }
    return 'Tunis';
}

// Route
router.get('/smart', authMiddleware, searchSmart);

export default router;