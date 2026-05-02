const dotenv = require('dotenv');
dotenv.config();

module.exports = {
    jwtSecret: process.env.JWT_SECRET || (() => { throw new Error('JWT_SECRET environment variable must be set'); })(),
    jwtExpiration: process.env.JWT_EXPIRE || '7d'
};
