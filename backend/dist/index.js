"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const path_1 = __importDefault(require("path"));
const trailingSlash_1 = require("./middleware/trailingSlash");
const seoRedirect_1 = require("./middleware/seoRedirect");
// Public routes
const solutions_1 = __importDefault(require("./routes/public/solutions"));
const cases_1 = __importDefault(require("./routes/public/cases"));
const news_1 = __importDefault(require("./routes/public/news"));
const channels_1 = __importDefault(require("./routes/public/channels"));
const tags_1 = __importDefault(require("./routes/public/tags"));
const sitemap_1 = __importDefault(require("./routes/public/sitemap"));
const news_channels_1 = __importDefault(require("./routes/public/news-channels"));
// Admin routes
const auth_1 = __importDefault(require("./routes/admin/auth"));
const solutions_2 = __importDefault(require("./routes/admin/solutions"));
const cases_2 = __importDefault(require("./routes/admin/cases"));
const news_2 = __importDefault(require("./routes/admin/news"));
const channels_2 = __importDefault(require("./routes/admin/channels"));
const tags_2 = __importDefault(require("./routes/admin/tags"));
const sidebar_1 = __importDefault(require("./routes/admin/sidebar"));
const redirects_1 = __importDefault(require("./routes/admin/redirects"));
const upload_1 = __importDefault(require("./routes/admin/upload"));
const images_1 = __importDefault(require("./routes/admin/images"));
const dashboard_1 = __importDefault(require("./routes/admin/dashboard"));
const accounts_1 = __importDefault(require("./routes/admin/accounts"));
const seo_1 = __importDefault(require("./routes/admin/seo"));
const seo_assets_1 = __importDefault(require("./routes/admin/seo-assets"));
const products_1 = __importDefault(require("./routes/admin/products"));
const tools_1 = __importDefault(require("./routes/admin/tools"));
const news_channels_2 = __importDefault(require("./routes/admin/news-channels"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 4000;
// ─── Security & Parsing ───────────────────────────────────────────────────────
app.use((0, helmet_1.default)({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use((0, cors_1.default)({
    origin: [
        process.env.FRONTEND_URL || 'http://192.168.3.6',
        'http://192.168.3.6:3000',
        'http://localhost:3000',
        'http://127.0.0.1:3000',
    ],
    credentials: true,
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// ─── Static Files (uploaded images) ──────────────────────────────────────────
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '../uploads')));
// ─── SEO Middleware ───────────────────────────────────────────────────────────
app.use(trailingSlash_1.trailingSlashMiddleware);
app.use(seoRedirect_1.seoRedirectMiddleware);
// ─── Public API Routes ────────────────────────────────────────────────────────
app.use('/api/solutions', solutions_1.default);
app.use('/api/cases', cases_1.default);
app.use('/api/news', news_1.default);
app.use('/api/channels', channels_1.default);
app.use('/api/tags', tags_1.default);
app.use('/api/sitemap', sitemap_1.default);
app.use('/api/news-channels', news_channels_1.default);
// ─── Admin API Routes (all require JWT auth except /api/admin/auth) ───────────
app.use('/api/admin/auth', auth_1.default);
app.use('/api/admin/dashboard', dashboard_1.default);
app.use('/api/admin/solutions', solutions_2.default);
app.use('/api/admin/cases', cases_2.default);
app.use('/api/admin/news', news_2.default);
app.use('/api/admin/channels', channels_2.default);
app.use('/api/admin/tags', tags_2.default);
app.use('/api/admin/sidebar', sidebar_1.default);
app.use('/api/admin/redirects', redirects_1.default);
app.use('/api/admin/upload', upload_1.default);
app.use('/api/admin/images', images_1.default);
app.use('/api/admin/accounts', accounts_1.default);
app.use('/api/admin/seo', seo_1.default);
app.use('/api/admin/seo-assets', seo_assets_1.default);
app.use('/api/admin/products', products_1.default);
app.use('/api/admin/tools', tools_1.default);
app.use('/api/admin/news-channels', news_channels_2.default);
// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
});
// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
    console.error('[ERROR]', err.message);
    res.status(500).json({ error: 'Internal server error' });
});
app.listen(PORT, () => {
    console.log(`🚀 NAS Portal API running on port ${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV}`);
});
exports.default = app;
//# sourceMappingURL=index.js.map