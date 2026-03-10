import { Router, Request, Response } from 'express';
import { authMiddleware } from '../../middleware/authMiddleware';
import { prisma } from '../../utils/prisma';
import { processSections } from '../../utils/sections';

const router = Router();
router.use(authMiddleware);

router.get('/', async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const q = req.query.q as string;
    const status = req.query.status as string;

    const where: Record<string, unknown> = {};
    if (q) where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { summary: { contains: q, mode: 'insensitive' } },
    ];
    if (status) where.status = status;

    try {
        const [items, total] = await Promise.all([
            prisma.case.findMany({
                where, skip: (page - 1) * limit, take: limit,
                orderBy: { createdAt: 'desc' },
                include: { targetSolution: { select: { id: true, title: true, slug: true } } },
            }),
            prisma.case.count({ where }),
        ]);
        res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

router.get('/:id', async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        const item = await prisma.case.findUnique({
            where: { id },
            include: { targetSolution: { select: { id: true, title: true, slug: true } } },
        });
        if (!item) { res.status(404).json({ error: 'Not found' }); return; }

        const tagMaps = await prisma.contentTagMap.findMany({ where: { contentId: id, contentType: 'case' } });
        const tagIds = tagMaps.map(t => t.tagId);
        const tags = tagIds.length > 0 ? await prisma.filterTag.findMany({ where: { id: { in: tagIds } } }) : [];
        const images = await prisma.contentImage.findMany({
            where: { contentId: id, contentType: 'case' }, orderBy: { sortOrder: 'asc' },
        });

        res.json({ ...item, tags, tagIds, images });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});;

router.post('/', async (req: Request, res: Response) => {
    const { title, slug, summary, contentHtml, outline, metaTitle, metaDescription,
        coverImage, status, publishedAt, targetSolutionId, tagIds, docxUrl, sections,
        faqJson, targetAudience } = req.body;

    if (!title || !slug || !targetSolutionId) {
        res.status(400).json({ error: 'title, slug, and targetSolutionId are required' });
        return;
    }

    const sectionData = processSections(sections);

    try {
        const item = await prisma.case.create({
            data: {
                title, slug, summary,
                contentHtml: sectionData.contentHtml ?? contentHtml,
                outline: sectionData.outline ?? outline,
                sections: sectionData.sections ?? undefined,
                docxUrl: docxUrl || null,
                metaTitle, metaDescription,
                coverImage, status: status || 'draft',
                publishedAt: publishedAt ? new Date(publishedAt) : null,
                targetSolutionId: parseInt(targetSolutionId),
                faqJson: faqJson ?? undefined,
                targetAudience: targetAudience || null,
            },
        });

        if (tagIds?.length) {
            await prisma.contentTagMap.createMany({
                data: tagIds.map((tagId: number) => ({ contentId: item.id, tagId, contentType: 'case' })),
            });
        }

        res.status(201).json(item);
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2002') { res.status(409).json({ error: 'Slug already exists' }); return; }
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});;

router.put('/:id', async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const { title, slug, summary, metaTitle, metaDescription,
        coverImage, status, publishedAt, targetSolutionId, tagIds, sections,
        faqJson, targetAudience } = req.body;

    if (!targetSolutionId) { res.status(400).json({ error: 'targetSolutionId is required' }); return; }

    const sectionData = processSections(sections);

    const contentData: Record<string, any> = {};
    if (sectionData.sections) {
        contentData.sections = sectionData.sections;
        contentData.contentHtml = sectionData.contentHtml;
        contentData.outline = sectionData.outline;
    } else {
        if ('contentHtml' in req.body) contentData.contentHtml = req.body.contentHtml;
        if ('outline' in req.body) contentData.outline = req.body.outline;
    }
    if ('docxUrl' in req.body) contentData.docxUrl = req.body.docxUrl ?? null;
    if ('faqJson' in req.body) contentData.faqJson = faqJson ?? null;
    if ('targetAudience' in req.body) contentData.targetAudience = targetAudience || null;

    try {
        await prisma.contentTagMap.deleteMany({ where: { contentId: id, contentType: 'case' } });
        const item = await prisma.case.update({
            where: { id },
            data: {
                title, slug, summary, ...contentData, metaTitle, metaDescription,
                coverImage, status, publishedAt: publishedAt ? new Date(publishedAt) : null,
                targetSolutionId: parseInt(targetSolutionId),
            },
        });
        if (tagIds?.length) {
            await prisma.contentTagMap.createMany({
                data: tagIds.map((tagId: number) => ({ contentId: id, tagId, contentType: 'case' })),
            });
        }
        res.json(item);
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2025') { res.status(404).json({ error: 'Not found' }); return; }
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});


router.delete('/:id', async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    try {
        await prisma.contentTagMap.deleteMany({ where: { contentId: id, contentType: 'case' } });
        await prisma.contentImage.deleteMany({ where: { contentId: id, contentType: 'case' } });
        await prisma.case.delete({ where: { id } });
        res.json({ success: true });
    } catch (err: unknown) {
        if ((err as { code?: string }).code === 'P2025') { res.status(404).json({ error: 'Not found' }); return; }
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
