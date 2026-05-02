exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                message: `L'accès est refusé pour le rôle: ${req.user ? req.user.role : 'inconnu'}`
            });
        }
        next();
    };
};
