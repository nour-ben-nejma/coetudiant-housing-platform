import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Theme = 'light' | 'dark';
type Language = 'fr' | 'en' | 'ar';

interface Translations {
    dashboard: string;
    addHouse: string;
    myProperties: string;
    visitRequests: string;
    visits: string;
    notifications: string;
    profile: string;
    settings: string;
    support: string;
    security: string;
    logout: string;
    search: string;
    favorites: string;
    messages: string;
    welcome: string;
    appearance: string;
    language: string;
    accessibility: string;
    light: string;
    dark: string;
    system: string;
    emailNotif: string;
    pushNotif: string;
    changePassword: string;
    save: string;
    // Profile
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    city: string;
    faculty: string;
    fieldOfStudy: string;
    budget: string;
    distance: string;
    updateProfile: string;
    cancel: string;
    studentInfo: string;
    personalInfo: string;
    loading: string;
    // Notifications
    noNotifications: string;
    markAllRead: string;
    notificationsTitle: string;
    stayInformed: string;
    // Dashboard
    welcomeHero: string;
    welcomeSub: string;
    recommendations: string;
    recommendationDesc: string;
    noProperties: string;
    modifyCriteria: string;
    month: string;
    monthShort: string;
    recommended: string;
    profileStatus: string;
    profileComplete: string;
    // Visits
    visitRequestsTitle: string;
    visitCountLabel: string;
    noVisitsDesc: string;
    exploreHomes: string;
    manageVisits: string;
    total: string;
    pending: string;
    accepted: string;
    refused: string;
    cancelled: string;
    filters: string;
    allRequests: string;
    acceptVisit: string;
    refuseVisit: string;
    studentMessage: string;
    ownerResponse: string;
    dateRequested: string;
    student: string;
    property: string;
    noRequests: string;
    confirmAccept: string;
    confirmRefuse: string;
    // Favorites
    removeFavoriteConfirm: string;
    back: string;
    yourFavoriteHomes: string;
    noFavoritesDesc: string;
    addedToFavorites: string;
    removedFromFavorites: string;
    // Property Details
    interested: string;
    requestVisit: string;
    equipment: string;
    owner: string;
    perMonth: string;
    priceOnRequest: string;
    addressNotSpecified: string;
    noDescription: string;
    futureDateWarning: string;
    selectDateWarning: string;
    requestSentTitle: string;
    requestSentText: string;
    loadingProperty: string;
    propertyNotFound: string;
    backToDashboard: string;
    rooms: string;
    bathrooms: string;
    sendVisitRequest: string;
    // Navbar
    home: string;
    login: string;
    searchCourse: string;
    learnTogether: string;
    moreOptions: string;
    aboutUs: string;
    contactUs: string;
}

const translations: Record<Language, Translations> = {
    fr: {
        dashboard: 'Tableau de bord',
        addHouse: 'Ajouter un bien',
        myProperties: 'Mes biens',
        visitRequests: 'Demandes de visite',
        visits: 'Visites',
        notifications: 'Notifications',
        profile: 'Profil',
        settings: 'Paramètres',
        support: 'Aide',
        security: 'Sécurité',
        logout: 'Déconnexion',
        search: 'Rechercher',
        favorites: 'Favoris',
        messages: 'Messages',
        welcome: 'Bienvenue',
        appearance: 'Apparence',
        language: 'Langue',
        accessibility: 'Accessibilité',
        light: 'Clair',
        dark: 'Sombre',
        system: 'Système',
        emailNotif: 'Notifications Email',
        pushNotif: 'Notifications Push',
        changePassword: 'Changer de mot de passe',
        save: 'Enregistrer',
        // Profile
        firstName: 'Prénom',
        lastName: 'Nom',
        email: 'Email',
        phone: 'Téléphone',
        city: 'Ville',
        faculty: 'Faculté',
        fieldOfStudy: 'Filière',
        budget: 'Budget Max',
        distance: 'Distance Max (km)',
        updateProfile: 'Mettre à jour',
        cancel: 'Annuler',
        studentInfo: 'Informations Étudiant',
        personalInfo: 'Informations Personnelles',
        loading: 'Chargement...',
        // Notifications
        noNotifications: 'Aucune notification pour le moment',
        markAllRead: 'Tout marquer comme lu',
        notificationsTitle: 'Vos Notifications',
        stayInformed: 'Restez informé de vos activités',
        // Dashboard
        welcomeHero: 'Trouvez votre logement étudiant',
        welcomeSub: 'en toute sérénité',
        recommendations: 'Recommandations personnalisées',
        recommendationDesc: 'Des suggestions adaptées à votre budget, votre campus et vos préférences.',
        noProperties: 'Aucune propriété trouvée',
        modifyCriteria: 'Modifiez vos critères pour voir plus de résultats.',
        month: '/ mois',
        monthShort: 'mois',
        recommended: 'recommandé',
        profileStatus: 'Statut du profil',
        profileComplete: 'Complet à 100%',
        // Visits
        visitRequestsTitle: 'Mes demandes de visite',
        visitCountLabel: 'demande',
        noVisitsDesc: 'Parcourez les logements et demandez une visite pour commencer.',
        exploreHomes: 'Voir les logements',
        manageVisits: 'Gérez les demandes de visite pour vos propriétés',
        total: 'Total',
        pending: 'En attente',
        accepted: 'Acceptée',
        refused: 'Refusée',
        cancelled: 'Annulée',
        filters: 'Filtres',
        allRequests: 'Toutes les demandes',
        acceptVisit: 'Accepter la visite',
        refuseVisit: 'Refuser la demande',
        studentMessage: 'Message de l\'étudiant',
        ownerResponse: 'Votre réponse',
        dateRequested: 'Demandée le',
        student: 'Étudiant',
        property: 'Propriété',
        noRequests: 'Aucune demande pour le moment',
        confirmAccept: 'Confirmer l\'acceptation',
        confirmRefuse: 'Confirmer le refus',
        // Favorites
        removeFavoriteConfirm: 'Retirer ce logement ?',
        back: 'Retour',
        yourFavoriteHomes: 'Vos logements préférés en un coup d’œil',
        noFavoritesDesc: 'Cliquez sur le cœur d’un logement pour le retrouver ici.',
        addedToFavorites: '❤️ Ajouté aux favoris',
        removedFromFavorites: '💔 Retiré des favoris',
        // Property Details
        interested: 'Intéressé ?',
        requestVisit: 'Demander une visite',
        equipment: 'Équipements',
        owner: 'Propriétaire',
        perMonth: 'par mois',
        priceOnRequest: 'Prix sur demande',
        addressNotSpecified: 'Adresse non renseignée',
        noDescription: 'Aucune description disponible.',
        futureDateWarning: 'La date de visite doit être dans le futur',
        selectDateWarning: 'Veuillez sélectionner une date et une heure',
        requestSentTitle: 'Demande envoyée !',
        requestSentText: 'Le propriétaire vous répondra très bientôt',
        loadingProperty: 'Chargement du logement...',
        propertyNotFound: 'Logement non trouvé',
        backToDashboard: 'Retour au tableau de bord',
        rooms: 'chambre',
        bathrooms: 'salle de bain',
        sendVisitRequest: 'Envoyer la demande',
        // Navbar
        home: 'Accueil',
        login: 'Connexion',
        searchCourse: 'Rechercher un cours...',
        learnTogether: 'Apprendre ensemble',
        moreOptions: 'Plus d\'options',
        aboutUs: 'À propos de nous',
        contactUs: 'Nous contacter'
    },
    en: {
        dashboard: 'Dashboard',
        addHouse: 'Add Property',
        myProperties: 'My Properties',
        visitRequests: 'Visit Requests',
        visits: 'Visits',
        notifications: 'Notifications',
        profile: 'Profile',
        settings: 'Settings',
        support: 'Help',
        security: 'Security',
        logout: 'Logout',
        search: 'Search',
        favorites: 'Favorites',
        messages: 'Messages',
        welcome: 'Welcome',
        appearance: 'Appearance',
        language: 'Language',
        accessibility: 'Accessibility',
        light: 'Light',
        dark: 'Dark',
        system: 'System',
        emailNotif: 'Email Notifications',
        pushNotif: 'Push Notifications',
        changePassword: 'Change Password',
        save: 'Save',
        // Profile
        firstName: 'First Name',
        lastName: 'Last Name',
        email: 'Email',
        phone: 'Phone',
        city: 'City',
        faculty: 'Faculty',
        fieldOfStudy: 'Field of Study',
        budget: 'Max Budget',
        distance: 'Max Distance (km)',
        updateProfile: 'Update Profile',
        cancel: 'Cancel',
        studentInfo: 'Student Information',
        personalInfo: 'Personal Information',
        loading: 'Loading...',
        // Notifications
        noNotifications: 'No notifications at the moment',
        markAllRead: 'Mark all as read',
        notificationsTitle: 'Your Notifications',
        stayInformed: 'Stay informed about your activities',
        // Dashboard
        welcomeHero: 'Find your student housing',
        welcomeSub: 'with peace of mind',
        recommendations: 'Personalized Recommendations',
        recommendationDesc: 'Suggestions tailored to your budget, campus, and preferences.',
        noProperties: 'No properties found',
        modifyCriteria: 'Modify your criteria to see more results.',
        month: '/ month',
        monthShort: 'mo',
        recommended: 'recommended',
        profileStatus: 'Profile status',
        profileComplete: '100% Complete',
        // Visits
        visitRequestsTitle: 'My Visit Requests',
        visitCountLabel: 'request',
        noVisitsDesc: 'Browse properties and request a visit to get started.',
        exploreHomes: 'Explore Homes',
        manageVisits: 'Manage visit requests for your properties',
        total: 'Total',
        pending: 'Pending',
        accepted: 'Accepted',
        refused: 'Refused',
        cancelled: 'Cancelled',
        filters: 'Filters',
        allRequests: 'All Requests',
        acceptVisit: 'Accept Visit',
        refuseVisit: 'Refuse Request',
        studentMessage: 'Student Message',
        ownerResponse: 'Your Response',
        dateRequested: 'Requested on',
        student: 'Student',
        property: 'Property',
        noRequests: 'No requests at the moment',
        confirmAccept: 'Confirm Acceptance',
        confirmRefuse: 'Confirm Refusal',
        // Favorites
        removeFavoriteConfirm: 'Remove this property?',
        back: 'Back',
        yourFavoriteHomes: 'Your favorite properties at a glance',
        noFavoritesDesc: 'Click on the heart icon of a property to find it here.',
        addedToFavorites: '❤️ Added to favorites',
        removedFromFavorites: '💔 Removed from favorites',
        // Property Details
        interested: 'Interested?',
        requestVisit: 'Request a visit',
        equipment: 'Equipment',
        owner: 'Owner',
        perMonth: 'per month',
        priceOnRequest: 'Price on request',
        addressNotSpecified: 'Address not specified',
        noDescription: 'No description available.',
        futureDateWarning: 'The visit date must be in the future',
        selectDateWarning: 'Please select a date and time',
        requestSentTitle: 'Request sent!',
        requestSentText: 'The owner will respond soon',
        loadingProperty: 'Loading property...',
        propertyNotFound: 'Property not found',
        backToDashboard: 'Back to Dashboard',
        rooms: 'room',
        bathrooms: 'bathroom',
        sendVisitRequest: 'Send request',
        // Navbar
        home: 'Home',
        login: 'Login',
        searchCourse: 'Search for a course...',
        learnTogether: 'Learn together',
        moreOptions: 'More options',
        aboutUs: 'About us',
        contactUs: 'Contact us'
    },
    ar: {
        dashboard: 'لوحة القيادة',
        addHouse: 'إضافة عقار',
        myProperties: 'عقاراتي',
        visitRequests: 'طلبات الزيارة',
        visits: 'الزيارات',
        notifications: 'الإشعارات',
        profile: 'الملف الشخصي',
        settings: 'الإعدادات',
        support: 'مساعدة',
        security: 'الأمان',
        logout: 'تسجيل الخروج',
        search: 'بحث',
        favorites: 'المفضلة',
        messages: 'الرسائل',
        welcome: 'مرحبًا',
        appearance: 'المظهر',
        language: 'اللغة',
        accessibility: 'سهولة الوصول',
        light: 'فاتح',
        dark: 'داكن',
        system: 'نظام',
        emailNotif: 'إشعارات البريد الإلكتروني',
        pushNotif: 'إشعارات التطبيق',
        changePassword: 'تغيير كلمة المرور',
        save: 'حفظ',
        // Profile
        firstName: 'الاسم الأول',
        lastName: 'اسم العائلة',
        email: 'البريد الإلكتروني',
        phone: 'الهاتف',
        city: 'المدينة',
        faculty: 'الكلية',
        fieldOfStudy: 'التخصص',
        budget: 'الميزانية القصوى',
        distance: 'المسافة القصوى (كم)',
        updateProfile: 'تحديث الملف الشخصي',
        cancel: 'إلغاء',
        studentInfo: 'معلومات الطالب',
        personalInfo: 'المعلومات الشخصية',
        loading: 'جار التحميل...',
        // Notifications
        noNotifications: 'لا توجد إشعارات في الوقت الحالي',
        markAllRead: 'تحديد الكل كمقروء',
        notificationsTitle: 'إشعاراتك',
        stayInformed: 'ابق على اطلاع بأنشطتك',
        // Dashboard
        welcomeHero: 'اعثر على سكن طلابي',
        welcomeSub: 'بكل راحة بال',
        recommendations: 'توصيات مخصصة',
        recommendationDesc: 'اقتراحات مصممة خصيصًا لميزانيتك وحرمك الجامعي وتفضيلاتك.',
        noProperties: 'لم يتم العثور على عقارات',
        modifyCriteria: 'قم بتعديل معاييرك لرؤية المزيد من النتائج.',
        month: '/ شهر',
        monthShort: 'شهر',
        recommended: 'موصى به',
        profileStatus: 'حالة الملف الشخصي',
        profileComplete: 'مكتمل بنسبة 100%',
        // Visits
        visitRequestsTitle: 'طلبات الزيارة الخاصة بي',
        visitCountLabel: 'طلب',
        noVisitsDesc: 'تصفح العقارات واطلب زيارة للبدء.',
        exploreHomes: 'مشاهدة العقارات',
        manageVisits: 'إدارة طلبات الزيارة لعقاراتك',
        total: 'المجموع',
        pending: 'قيد الانتظار',
        accepted: 'مقبولة',
        refused: 'مرفوضة',
        cancelled: 'ملغاة',
        filters: 'تصفية',
        allRequests: 'جميع الطلبات',
        acceptVisit: 'قبول الزيارة',
        refuseVisit: 'رفض الطلب',
        studentMessage: 'رسالة الطالب',
        ownerResponse: 'ردك',
        dateRequested: 'تاريخ الطلب',
        student: 'الطالب',
        property: 'العقار',
        noRequests: 'لا توجد طلبات في الوقت الحالي',
        confirmAccept: 'تأكيد القبول',
        confirmRefuse: 'تأكيد الرفض',
        // Favorites
        removeFavoriteConfirm: 'إزالة هذا العقار؟',
        back: 'عودة',
        yourFavoriteHomes: 'عقاراتك المفضلة في لمحة',
        noFavoritesDesc: 'انقر على أيقونة القلب في العقار لتجده هنا.',
        addedToFavorites: '❤️ تمت الإضافة إلى المفضلة',
        removedFromFavorites: '💔 تمت الإزالة من المفضلة',
        // Property Details
        interested: 'هل أنت مهتم؟',
        requestVisit: 'طلب زيارة',
        equipment: 'المعدات',
        owner: 'المالك',
        perMonth: 'في الشهر',
        priceOnRequest: 'السعر عند الطلب',
        addressNotSpecified: 'العنوان غير محدد',
        noDescription: 'لا يوجد وصف متاح.',
        futureDateWarning: 'يجب أن يكون تاريخ الزيارة في المستقبل',
        selectDateWarning: 'يرجى اختيار التاريخ والوقت',
        requestSentTitle: 'تم إرسال الطلب!',
        requestSentText: 'سيرد المالك قريبًا',
        loadingProperty: 'جار تحميل العقار...',
        propertyNotFound: 'العقار غير موجود',
        backToDashboard: 'العودة إلى لوحة القيادة',
        rooms: 'غرفة',
        bathrooms: 'حمام',
        sendVisitRequest: 'إرسال الطلب',
        // Navbar
        home: 'الرئيسية',
        login: 'تسجيل الدخول',
        searchCourse: 'البحث عن دورة...',
        learnTogether: 'نتعلم معًا',
        moreOptions: 'خيارات إضافية',
        aboutUs: 'من نحن',
        contactUs: 'اتصل بنا'
    }
};

interface ThemeContextType {
    theme: Theme;
    toggleTheme: (theme: Theme) => void;
    language: Language;
    setLanguage: (lang: Language) => void;
    t: Translations;
    dir: 'ltr' | 'rtl';
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setTheme] = useState<Theme>(
        (localStorage.getItem('theme') as Theme) || 'light'
    );
    const [language, setLanguageState] = useState<Language>(
        (localStorage.getItem('language') as Language) || 'fr'
    );

    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => {
        localStorage.setItem('language', language);
        // Handle RTL for Arabic
        document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = language;
    }, [language]);

    const setLanguage = (lang: Language) => {
        setLanguageState(lang);
    };

    const toggleTheme = (newTheme: Theme) => {
        setTheme(newTheme);
    };

    const value = {
        theme,
        toggleTheme,
        language,
        setLanguage,
        t: translations[language],
        dir: (language === 'ar' ? 'rtl' : 'ltr') as 'ltr' | 'rtl'
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
