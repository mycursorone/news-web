import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { trailingSlashMiddleware } from './middleware/trailingSlash';
import { seoRedirectMiddleware } from './middleware/seoRedirect';

// Public routes
import solutionsPublicRouter from './routes/public/solutions';
import casesPublicRouter from './routes/public/cases';
import newsPublicRouter from './routes/public/news';
import channelsPublicRouter from './routes/public/channels';
import tagsPublicRouter from './routes/public/tags';
import sitemapRouter from './routes/public/sitemap';
import newsChannelsPublicRouter from './routes/public/news-channels';

// Admin routes
import authRouter from './routes/admin/auth';
import solutionsAdminRouter from './routes/admin/solutions';
import casesAdminRouter from './routes/admin/cases';
import newsAdminRouter from './routes/admin/news';
import channelsAdminRouter from './routes/admin/channels';
import tagsAdminRouter from './routes/admin/tags';
import sidebarAdminRouter from './routes/admin/sidebar';
import redirectsAdminRouter from './routes/admin/redirects';
import uploadAdminRouter from './routes/admin/upload';
import imagesAdminRouter from './routes/admin/images';
import dashboardAdminRouter from './routes/admin/dashboard';
import accountsAdminRouter from './routes/admin/accounts';
import seoAdminRouter from './routes/admin/seo';
import seoAssetsAdminRouter from './routes/admin/seo-assets';
import productsAdminRouter from './routes/admin/products';
import toolsAdminRouter from './routes/admin/tools';
import newsChannelsAdminRouter from './routes/admin/news-channels';

const app = express();
const PORT = process.env.PORT || 4000;

// ─── Security & Parsing ───────────────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
    origin: [
        process.env.FRONTEND_URL || 'http://192.168.3.6',
        'http://192.168.3.6:3000',
        'http://localhost:3000',
        'http://127.0.0.1:3000',
    ],
    credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Static Files (uploaded images) ──────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ─── SEO Middleware ───────────────────────────────────────────────────────────
app.use(trailingSlashMiddleware);
app.use(seoRedirectMiddleware);

// ─── Public API Routes ────────────────────────────────────────────────────────
app.use('/api/solutions', solutionsPublicRouter);
app.use('/api/cases', casesPublicRouter);
app.use('/api/news', newsPublicRouter);
app.use('/api/channels', channelsPublicRouter);
app.use('/api/tags', tagsPublicRouter);
app.use('/api/sitemap', sitemapRouter);
app.use('/api/news-channels', newsChannelsPublicRouter);

// ─── Admin API Routes (all require JWT auth except /api/admin/auth) ───────────
app.use('/api/admin/auth', authRouter);
app.use('/api/admin/dashboard', dashboardAdminRouter);
app.use('/api/admin/solutions', solutionsAdminRouter);
app.use('/api/admin/cases', casesAdminRouter);
app.use('/api/admin/news', newsAdminRouter);
app.use('/api/admin/channels', channelsAdminRouter);
app.use('/api/admin/tags', tagsAdminRouter);
app.use('/api/admin/sidebar', sidebarAdminRouter);
app.use('/api/admin/redirects', redirectsAdminRouter);
app.use('/api/admin/upload', uploadAdminRouter);
app.use('/api/admin/images', imagesAdminRouter);
app.use('/api/admin/accounts', accountsAdminRouter);
app.use('/api/admin/seo', seoAdminRouter);
app.use('/api/admin/seo-assets', seoAssetsAdminRouter);
app.use('/api/admin/products', productsAdminRouter);
app.use('/api/admin/tools', toolsAdminRouter);
app.use('/api/admin/news-channels', newsChannelsAdminRouter);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[ERROR]', err.message);
    res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
    console.log(`🚀 NAS Portal API running on port ${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV}`);
});

export default app;
