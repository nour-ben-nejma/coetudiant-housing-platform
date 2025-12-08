// services/FacultesService.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

class FacultesService {
  static facultesData = null;

  // Méthode pour obtenir le chemin absolu
  static getFilePath() {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    return path.join(__dirname, '..', 'data', 'facultes_tunisiennes.json');
  }

  // Charger les données une seule fois
  static loadFacultesData() {
    if (!this.facultesData) {
      try {
        const filePath = this.getFilePath();
        console.log('📂 Chargement du fichier facultés depuis:', filePath);
        
        if (!fs.existsSync(filePath)) {
          throw new Error(`Fichier non trouvé: ${filePath}`);
        }

        const rawData = fs.readFileSync(filePath, 'utf8');
        this.facultesData = JSON.parse(rawData);
        console.log(`✅ ${this.facultesData.facultes.length} facultés chargées`);
        
      } catch (error) {
        console.error('❌ Erreur de chargement des facultés:', error);
        throw error;
      }
    }
    return this.facultesData;
  }

  // Obtenir toutes les facultés formatées pour dropdown
  static getAllFacultes() {
    const data = this.loadFacultesData();
    
    return data.facultes.map(f => ({
      id: f.id,
      nom: f.nom,
      universite: f.universite,
      ville: f.ville,
      coords: f.coords,
      abreviations: f.abreviations || [] // Ajout des abréviations
    }));
  }

  // Obtenir format pour select HTML
  static getForSelect() {
    const facultes = this.getAllFacultes();
    
    return facultes.map(f => ({
      value: f.id,
      label: `${f.nom} - ${f.universite} (${f.ville})`,
      nom: f.nom,
      universite: f.universite,
      ville: f.ville,
      abreviations: f.abreviations
    })).sort((a, b) => a.label.localeCompare(b.label));
  }

  // Rechercher une faculté par ID
  static getFaculteById(id) {
    const data = this.loadFacultesData();
    const idNumber = Number(id);
    
    return data.facultes.find(f => f.id === idNumber);
  }

  // Rechercher par nom (autocomplete) AVEC ABRÉVIATIONS
  static searchFacultes(query) {
    const data = this.loadFacultesData();
    const searchTerm = query.toLowerCase().trim();
    
    if (!searchTerm || searchTerm.length < 2) {
      return data.facultes.slice(0, 20);
    }
    
    return data.facultes.filter(f => {
      // 1. Recherche dans le nom
      if (f.nom.toLowerCase().includes(searchTerm)) return true;
      
      // 2. Recherche dans l'université
      if (f.universite.toLowerCase().includes(searchTerm)) return true;
      
      // 3. Recherche dans la ville
      if (f.ville.toLowerCase().includes(searchTerm)) return true;
      
      // 4. Recherche dans le nom complet
      const nomComplet = `${f.nom} ${f.universite} ${f.ville}`.toLowerCase();
      if (nomComplet.includes(searchTerm)) return true;
      
      // 5. Recherche dans les abréviations (NOUVEAU)
      if (f.abreviations && Array.isArray(f.abreviations)) {
        return f.abreviations.some(abbr => 
          abbr.toLowerCase().includes(searchTerm)
        );
      }
      
      return false;
    }).slice(0, 20);
  }

  // Recherche avancée avec suggestions d'abréviations
  static searchFacultesAdvanced(query) {
    const results = this.searchFacultes(query);
    
    // Si la recherche donne peu de résultats, essayer de trouver des correspondances partielles
    if (results.length < 5 && query.length >= 2) {
      const data = this.loadFacultesData();
      const searchTerm = query.toLowerCase().trim();
      
      const alternativeResults = data.facultes.filter(f => {
        // Recherche de début de mot
        const nomWords = f.nom.toLowerCase().split(' ');
        const uniWords = f.universite.toLowerCase().split(' ');
        const villeWords = f.ville.toLowerCase().split(' ');
        
        // Vérifier si la recherche correspond au début d'un mot
        const startsWithSearch = (words) => 
          words.some(word => word.startsWith(searchTerm));
        
        if (startsWithSearch(nomWords) || startsWithSearch(uniWords) || startsWithSearch(villeWords)) {
          return true;
        }
        
        // Vérifier les abréviations
        if (f.abreviations) {
          return f.abreviations.some(abbr => 
            abbr.toLowerCase().startsWith(searchTerm)
          );
        }
        
        return false;
      }).slice(0, 20 - results.length);
      
      // Fusionner et dédupliquer les résultats
      const allResults = [...results, ...alternativeResults];
      const uniqueResults = [];
      const seenIds = new Set();
      
      for (const result of allResults) {
        if (!seenIds.has(result.id)) {
          seenIds.add(result.id);
          uniqueResults.push(result);
        }
      }
      
      return uniqueResults;
    }
    
    return results;
  }

  // Obtenir les abréviations populaires (pour suggestions)
  static getPopularAbbreviations() {
    const data = this.loadFacultesData();
    const abbreviations = new Set();
    
    data.facultes.forEach(f => {
      if (f.abreviations) {
        f.abreviations.forEach(abbr => {
          if (abbr.length <= 6) { // Seulement les abréviations courtes
            abbreviations.add(abbr);
          }
        });
      }
    });
    
    return Array.from(abbreviations).sort();
  }

  // Obtenir facultés par abréviation
  static getFacultesByAbbreviation(abbreviation) {
    const data = this.loadFacultesData();
    const abbrLower = abbreviation.toLowerCase().trim();
    
    return data.facultes.filter(f => 
      f.abreviations && Array.isArray(f.abreviations) &&
      f.abreviations.some(abbr => abbr.toLowerCase() === abbrLower)
    );
  }

  // Obtenir facultés par ville
  static getFacultesByVille(ville) {
    const data = this.loadFacultesData();
    return data.facultes.filter(f => 
      f.ville.toLowerCase() === ville.toLowerCase()
    );
  }

  // Obtenir statistiques améliorées
  static getStats() {
    const data = this.loadFacultesData();
    
    const villes = [...new Set(data.facultes.map(f => f.ville))];
    const universites = [...new Set(data.facultes.map(f => f.universite))];
    
    // Compter les facultés avec abréviations
    const withAbbreviations = data.facultes.filter(f => 
      f.abreviations && f.abreviations.length > 0
    ).length;
    
    // Collecter toutes les abréviations uniques
    const allAbbreviations = new Set();
    data.facultes.forEach(f => {
      if (f.abreviations) {
        f.abreviations.forEach(abbr => allAbbreviations.add(abbr));
      }
    });
    
    return {
      totalFacultes: data.facultes.length,
      totalVilles: villes.length,
      totalUniversites: universites.length,
      withAbbreviations: withAbbreviations,
      totalAbbreviations: allAbbreviations.size,
      villes: villes.sort(),
      popularAbbreviations: Array.from(allAbbreviations)
        .filter(abbr => abbr.length <= 6)
        .sort()
        .slice(0, 10)
    };
  }

  // Générer des suggestions de recherche
  static getSearchSuggestions(query) {
    if (!query || query.length < 1) {
      return {
        suggestions: [],
        popular: this.getPopularAbbreviations().slice(0, 5)
      };
    }
    
    const searchTerm = query.toLowerCase();
    const suggestions = new Set();
    
    // Suggestions basées sur les abréviations
    const popularAbbr = this.getPopularAbbreviations();
    popularAbbr.forEach(abbr => {
      if (abbr.toLowerCase().startsWith(searchTerm)) {
        suggestions.add(abbr);
      }
    });
    
    // Suggestions basées sur les villes
    const data = this.loadFacultesData();
    const villes = [...new Set(data.facultes.map(f => f.ville))];
    villes.forEach(ville => {
      if (ville.toLowerCase().startsWith(searchTerm)) {
        suggestions.add(ville);
      }
    });
    
    // Suggestions basées sur les universités
    const universites = [...new Set(data.facultes.map(f => 
      f.universite.split(' ')[0] // Premier mot de l'université
    ))];
    universites.forEach(uni => {
      if (uni.toLowerCase().startsWith(searchTerm)) {
        suggestions.add(uni);
      }
    });
    
    return {
      suggestions: Array.from(suggestions).slice(0, 10),
      query: query
    };
  }
}

export default FacultesService;