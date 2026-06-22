import express, { Application } from 'express';
import cors from 'cors';
import { requestIdMiddleware } from './middlewares/requestId';
import { requestLoggerMiddleware } from './middlewares/requestLogger';
import { errorHandler } from './middlewares/errorHandler';
import routes from './routes';
import { env } from './config/env';

export function createApp(): Application {
    const app = express();

    // Middleware - Environment-aware CORS
    const corsOptions = {
        origin: env.nodeEnv === 'production' && env.frontendUrl
            ? env.frontendUrl // Production: only allow frontend URL
            : true, // Development: allow all origins (for mobile testing)
        credentials: true,
    };
    app.use(cors(corsOptions));
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use(requestIdMiddleware);
    app.use(requestLoggerMiddleware);

    // Routes
    app.use('/', routes);

    // Error handling (must be last)
    app.use(errorHandler);

    return app;
}
