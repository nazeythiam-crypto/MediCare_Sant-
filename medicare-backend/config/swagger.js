const swaggerJsDoc = require('swagger-jsdoc');

const swaggerOptions = {
    swaggerDefinition: {
        openapi: '3.0.0',
        info: {
            title: 'MediCare Santé API',
            version: '1.0.0',
            description: 'Documentation de l\'API pour le système de gestion médicale MediCare Santé',
            contact: {
                name: 'Support MediCare Santé',
            },
            servers: [
                {
                    url: 'http://localhost:5000',
                    description: 'Serveur de développement'
                }
            ],
        },
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        security: [{
            bearerAuth: [],
        }],
    },
    apis: ['./routes/*.js', './server.js'], // Chemins vers les fichiers contenant des annotations Swagger
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);

module.exports = swaggerDocs;
