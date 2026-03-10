import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import mammoth from 'mammoth';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import { authMiddleware } from '../../middleware/authMiddleware';
import { prisma } from '../../utils/prisma';

const router = Router();
router.use(authMiddleware);

// Multer config for DOCX uploads
const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        const dir = path.join(__dirname, '../../../uploads/docx');
        fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (_req, file, cb) => {
        cb(null, `${uuidv4()}-${file.originalname}`);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: (parseInt(process.env.MAX_FILE_SIZE_MB || '50')) * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            cb(null, true);
        } else {
            cb(new Error('Only .docx files are allowed'));
        }
    },
});

/**
 * POST /api/admin/upload/docx
 * Body: multipart/form-data
 *   - file: .docx file
 *   - contentId: number (optional, to associate images)
 *   - contentType: 'solution' | 'case' | 'news'
 *
 * Returns:
 *   - contentHtml: string (HTML content)
 *   - outline: [{id, title, level}] (H2 headings)
 *   - images: [{filename, url, altText}] (extracted images)
 */
/**
 * 公共 DOCX → HTML 处理逻辑（文件路径 → 结果）
 */
async function processDocxFile(
    filePath: string,
    storedFilename: string,
    contentId: number | null,
    contentType: string
): Promise<{
    contentHtml: string;
    outline: { id: string; title: string; level: number }[];
    docxUrl: string;
    images: { filename: string; url: string; altText: string }[];
    warnings: string[];
}> {
    const imagesDir = path.join(__dirname, '../../../uploads/images');
    fs.mkdirSync(imagesDir, { recursive: true });

    const storedDocxDir = path.join(__dirname, '../../../uploads/docx/stored');
    fs.mkdirSync(storedDocxDir, { recursive: true });
    const storedDocxPath = path.join(storedDocxDir, storedFilename);

    // 如果源文件和目标不同，复制到 stored 目录
    if (filePath !== storedDocxPath) {
        fs.copyFileSync(filePath, storedDocxPath);
    }
    const docxUrl = `/uploads/docx/stored/${storedFilename}`;

    const extractedImages: { filename: string; url: string; altText: string }[] = [];

    const result = await mammoth.convertToHtml(
        { path: filePath },
        {
            convertImage: mammoth.images.imgElement(async (image) => {
                const imageBuffer = await image.read();
                const ext = image.contentType === 'image/png' ? 'png' : 'jpg';
                const filename = `${uuidv4()}.${ext}`;
                const outputPath = path.join(imagesDir, filename);

                await sharp(imageBuffer)
                    .resize({ width: 1200, withoutEnlargement: true })
                    .toFile(outputPath);

                const imageUrl = `/uploads/images/${filename}`;
                extractedImages.push({ filename, url: imageUrl, altText: '' });

                if (contentId) {
                    await prisma.contentImage.create({
                        data: {
                            contentId,
                            contentType,
                            filename,
                            altText: '',
                            sortOrder: extractedImages.length - 1,
                        },
                    });
                }

                return { src: imageUrl };
            }),
        }
    );

    const contentHtml = result.value;

    // Extract headings for outline/TOC
    const outline: { id: string; title: string; level: number }[] = [];
    const h2Regex = /<h([23])[^>]*>(.*?)<\/h[23]>/gi;
    let match;
    let headingIndex = 0;

    while ((match = h2Regex.exec(contentHtml)) !== null) {
        const level = parseInt(match[1]);
        const rawTitle = match[2].replace(/<[^>]+>/g, '').trim();
        const id = `heading-${headingIndex++}`;
        outline.push({ id, title: rawTitle, level });
    }

    // Add IDs to headings in HTML for ScrollSpy
    let indexedHtml = contentHtml;
    let idx = 0;
    indexedHtml = indexedHtml.replace(/<h([23])([^>]*)>/gi, (_match, level, attrs) => {
        return `<h${level}${attrs} id="heading-${idx++}">`;
    });

    return {
        contentHtml: indexedHtml,
        outline,
        docxUrl,
        images: extractedImages,
        warnings: result.messages.filter(m => m.type === 'warning').map(m => m.message),
    };
}

/**
 * POST /api/admin/upload/docx
 * Body: multipart/form-data  (file = .docx binary)
 */
router.post('/docx', upload.single('file'), async (req: Request, res: Response) => {
    if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
    }

    const contentId = req.body.contentId ? parseInt(req.body.contentId) : null;
    const contentType = req.body.contentType || 'solution';
    const storedFilename = req.file.filename; // uuid-originalname.docx

    try {
        const result = await processDocxFile(req.file.path, storedFilename, contentId, contentType);
        // Clean up temp upload (stored copy already made inside processDocxFile)
        if (fs.existsSync(req.file.path) && req.file.path !== path.join(__dirname, '../../../uploads/docx/stored', storedFilename)) {
            fs.unlinkSync(req.file.path);
        }
        res.json(result);
    } catch (err) {
        console.error('[DOCX Upload Error]', err);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ error: 'Failed to process DOCX file' });
    }
});

/**
 * POST /api/admin/upload/docx-bin
 * Body: JSON { filename: string, data: number[] }
 *   data = Array.from(Uint8Array) — 由 OnlyOffice postMessage 传来的 DOCX 二进制
 */
router.post('/docx-bin', async (req: Request, res: Response) => {
    const { filename, data } = req.body;

    if (!filename || !Array.isArray(data) || data.length === 0) {
        res.status(400).json({ error: 'filename and data (number[]) are required' });
        return;
    }

    const contentId = req.body.contentId ? parseInt(req.body.contentId) : null;
    const contentType = req.body.contentType || 'solution';

    // 写入临时文件
    const tmpDir = path.join(__dirname, '../../../uploads/docx');
    fs.mkdirSync(tmpDir, { recursive: true });

    const tmpFilename = `${uuidv4()}-${filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const tmpPath = path.join(tmpDir, tmpFilename);

    try {
        const uint8arr = new Uint8Array(data);
        fs.writeFileSync(tmpPath, uint8arr);

        const storedFilename = tmpFilename; // 直接用 uuid 版本存储
        const result = await processDocxFile(tmpPath, storedFilename, contentId, contentType);

        // 清理临时文件（processDocxFile 已复制到 stored，此处不再需要）
        if (fs.existsSync(tmpPath)) {
            fs.unlinkSync(tmpPath);
        }

        res.json(result);
    } catch (err) {
        console.error('[DOCX Bin Upload Error]', err);
        if (fs.existsSync(tmpPath)) {
            fs.unlinkSync(tmpPath);
        }
        res.status(500).json({ error: 'Failed to process DOCX binary' });
    }
});

/**
 * POST /api/admin/upload/image
 * Body: multipart/form-data { file: image/jpeg|png|webp (max 10 MB) }
 * Returns: { url: '/uploads/images/xxxx.jpg' }
 */
const imageStorage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        const dir = path.join(__dirname, '../../../uploads/images');
        fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (_req, _file, cb) => {
        cb(null, `${uuidv4()}.tmp`);
    },
});

const imageUpload = multer({
    storage: imageStorage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
    fileFilter: (_req, file, cb) => {
        if (['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only image files (jpeg/png/webp/gif) are allowed'));
        }
    },
});

router.post('/image', imageUpload.single('file'), async (req: Request, res: Response) => {
    if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
    }
    try {
        const ext = req.file.mimetype === 'image/png' ? 'png' : req.file.mimetype === 'image/webp' ? 'webp' : 'jpg';
        const filename = `${uuidv4()}.${ext}`;
        const imagesDir = path.join(__dirname, '../../../uploads/images');
        const outputPath = path.join(imagesDir, filename);

        await sharp(req.file.path)
            .resize({ width: 1200, withoutEnlargement: true })
            .toFile(outputPath);

        // Remove temp file
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);

        const url = `/uploads/images/${filename}`;
        res.json({ url });
    } catch (err) {
        console.error('[Image Upload Error]', err);
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.status(500).json({ error: 'Failed to process image' });
    }
});

export default router;

