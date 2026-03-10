import { Router, Request, Response } from 'express';
import { authMiddleware } from '../../middleware/authMiddleware';
import { prisma } from '../../utils/prisma';
import { slugify } from 'transliteration';

const router = Router();
router.use(authMiddleware);

// POST /api/admin/tools/generate-slug
router.post('/generate-slug', async (req: Request, res: Response) => {
    const { title, summary, type = 'solution' } = req.body;

    if (!title) {
        res.status(400).json({ error: 'Title is required' });
        return;
    }

    try {
        // 1. Only use title for SEO-friendly compact slugs
        const textToSlugify = title;

        // 2. Transliterate to pinyin/english
        let rawSlug = slugify(textToSlugify, {
            lowercase: true,
            separator: '-',
            ignore: []
        });

        if (!rawSlug) {
            rawSlug = 'untitled';
        }

        // 3. Trim Slug for conciseness (Max 6-8 segments)
        // Split by '-' and take the first 6 parts to keep it highly semantic and short
        const parts = rawSlug.split('-');
        let baseSlug = parts.slice(0, 6).join('-');

        // Truncate to maximum 50 characters to prevent database/url length issues, avoiding cutting words in half if possible
        if (baseSlug.length > 50) {
            baseSlug = baseSlug.substring(0, 50);
            // Optional: try to cut at the last '-' so we don't end with half a word
            const lastDashIndex = baseSlug.lastIndexOf('-');
            if (lastDashIndex > 0) {
                baseSlug = baseSlug.substring(0, lastDashIndex);
            }
        }

        // Clean up any trailing dashes
        baseSlug = baseSlug.replace(/-+$/, '');

        // 3. Check for uniqueness in DB
        let finalSlug = baseSlug;
        let counter = 1;
        let exists = true;

        while (exists) {
            let record = null;
            if (type === 'solution') {
                record = await prisma.solution.findUnique({ where: { slug: finalSlug } });
            } else if (type === 'product') {
                record = await prisma.product.findUnique({ where: { slug: finalSlug } });
            } else if (type === 'case') {
                record = await prisma.case.findUnique({ where: { slug: finalSlug } });
            } else if (type === 'news') {
                record = await prisma.news.findUnique({ where: { slug: finalSlug } });
            }

            if (record) {
                finalSlug = `${baseSlug}-${counter}`;
                counter++;
            } else {
                exists = false;
            }
        }

        res.json({ slug: finalSlug });
    } catch (err) {
        console.error('Slug generation error:', err);
        res.status(500).json({ error: 'Server error during slug generation' });
    }
});

export default router;
