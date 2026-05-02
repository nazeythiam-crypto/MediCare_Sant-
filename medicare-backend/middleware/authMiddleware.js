const jwt = require('jsonwebtoken');
const authConfig = require('../config/auth');

exports.protect = (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ message: 'Non autorisé, pas de token' });
    }

    try {
        const decoded = jwt.verify(token, authConfig.jwtSecret);
        req.user = decoded; // { id, role, email, structure_id }
        next();
    } catch (error) {
        res.status(401).json({ message: 'Non autorisé, token invalide' });
    }
};
