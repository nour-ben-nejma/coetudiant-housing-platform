import React from 'react';
import { Heart, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Home {
    _id: string;
    titre: string;
    prix: number;
    type: string;
    images: string[];
    adresse: {
        ville: string;
        pays: string;
    };
    matchScore?: number;
    matchReasons?: string[];
}

interface PropertyCardProps {
    property: Home;
}

export default function PropertyCard({ property }: PropertyCardProps) {
    const navigate = useNavigate();

    // On utilise la première image ou un placeholder
    const imageUrl = property.images && property.images.length > 0
        ? property.images[0]
        : 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';

    return (
        <div
            className="group cursor-pointer flex flex-col gap-2.5 transition-all duration-300"
            onClick={() => navigate(`/property/${property._id}`)}
        >
            {/* Image Container - Slimmer aspect ratio */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100 border border-gray-100">
                <img
                    src={imageUrl}
                    alt={property.titre}
                    className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700 ease-in-out"
                />

                {/* Favoris Button - Slimmer */}
                <button
                    className="absolute top-2.5 right-2.5 p-2 rounded-xl bg-white/20 backdrop-blur-sm hover:bg-white/40 transition-all active:scale-90"
                    onClick={(e) => {
                        e.stopPropagation();
                    }}
                >
                    <Heart className="w-5 h-5 text-white drop-shadow-sm stroke-[2]" />
                </button>

                {/* Badge Recommandation - Elegant & Gold */}
                {property.matchScore && property.matchScore > 70 && (
                    <div className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-xl shadow-sm border border-airbnb-gold/10">
                        <span className="text-[10px] font-black text-airbnb-green flex items-center gap-1 uppercase tracking-tighter">
                            <Star className="w-2.5 h-2.5 fill-airbnb-gold text-airbnb-gold" />
                            {property.matchScore}%
                        </span>
                    </div>
                )}
            </div>

            {/* Info Container - Compact & Elegant */}
            <div className="flex flex-col px-1">
                <div className="flex justify-between items-baseline gap-2">
                    <h3 className="font-bold text-gray-900 line-clamp-1 text-sm lg:text-base">
                        {property.adresse?.ville || 'Tunis'}
                    </h3>
                    <div className="flex items-center gap-1 text-[11px] font-black text-airbnb-gold uppercase">
                        <Star className="w-3 h-3 fill-current" />
                        <span>Featured</span>
                    </div>
                </div>

                <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="px-1.5 py-0.5 bg-emerald-50 rounded-md border border-airbnb-gold/5">
                        <p className="text-[10px] font-black text-airbnb-green uppercase tracking-tighter">
                            {property.type}
                        </p>
                    </div>
                </div>

                <div className="mt-2.5 flex items-baseline gap-1">
                    <span className="text-lg font-black text-airbnb-green">{property.prix} DT</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">/ mois</span>
                </div>
            </div>
        </div>
    );
}
