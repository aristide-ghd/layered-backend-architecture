const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const config = require('./config/env');
const routes = require('./routes');
const errors = require('./errors');
const { notFound, errorHandler } = require('./middlewares');

const app = express();

// Logger HTTP
app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));

// Sécurité
app.use(helmet());

// Cookies (refresh token httpOnly)
app.use(cookieParser());

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
const allowedOrigins = [
    ...config.cors.allowedOrigins,
    ...(config.cors.frontendUrl
        ? config.cors.frontendUrl
              .split(',')
              .map((url) => url.trim())
              .filter(Boolean)
        : []),
];

app.use(
    cors({
        origin: (origin, callback) => {
            // Requêtes sans origin : Postman, curl, applications mobiles
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(
                errors.forbiddenError('Origine non autorisée par CORS.'),
            );
        },
        credentials: true,
        allowedHeaders: ['Content-Type', 'Authorization'],
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    }),
);

// Health check
app.get('/', (req, res) => res.send('API is running'));

// Routes de l'API
app.use('/api/v1', routes);

// 404 puis gestion centralisée des erreurs (toujours en dernier)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
