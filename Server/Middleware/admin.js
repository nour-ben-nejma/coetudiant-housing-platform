const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'Admin') {
        next();
    } else {
        return res.status(403).json({
            success: false,
            message: "Accès refusé. Réservé aux administrateurs."
        });
    }
};

export default isAdmin;
