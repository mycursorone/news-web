import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create default admin user
    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'admin123';
    const passwordHash = await bcrypt.hash(password, 12);

    const admin = await prisma.adminUser.upsert({
        where: { username },
        update: {},
        create: { username, passwordHash },
    });
    console.log(`✅ Admin user created: ${admin.username}`);

    // Seed sample channels
    const channels = [
        { name: '国产超融合备份', slug: 'hci-backup', description: '针对信创环境的存储解决方案', sortOrder: 1 },
        { name: '医疗影像存储', slug: 'medical-imaging', description: 'PACS 系统专用高密度存储', sortOrder: 2 },
        { name: '制造业数据管理', slug: 'manufacturing', description: '工业 4.0 数据底座解决方案', sortOrder: 3 },
        { name: '教育科研存储', slug: 'education', description: '高校与科研机构数据存储', sortOrder: 4 },
    ];

    for (const ch of channels) {
        await prisma.channel.upsert({
            where: { slug: ch.slug },
            update: {},
            create: ch,
        });
    }
    console.log(`✅ ${channels.length} channels seeded`);

    // Seed sample filter tags
    const tags = [
        // Industry tags
        { groupType: 'industry', label: '医疗行业', sortOrder: 1 },
        { groupType: 'industry', label: '制造行业', sortOrder: 2 },
        { groupType: 'industry', label: '教育行业', sortOrder: 3 },
        { groupType: 'industry', label: '金融行业', sortOrder: 4 },
        { groupType: 'industry', label: '政府/信创', sortOrder: 5 },
        // Scenario tags
        { groupType: 'scenario', label: '数据备份', sortOrder: 1 },
        { groupType: 'scenario', label: '灾难恢复', sortOrder: 2 },
        { groupType: 'scenario', label: '影像存储', sortOrder: 3 },
        { groupType: 'scenario', label: '协同办公', sortOrder: 4 },
        { groupType: 'scenario', label: '防勒索', sortOrder: 5 },
        // Product tags
        { groupType: 'product', label: 'SA3400D', sortOrder: 1 },
        { groupType: 'product', label: 'HD6500', sortOrder: 2 },
        { groupType: 'product', label: 'FS3410', sortOrder: 3 },
    ];

    for (const tag of tags) {
        await prisma.filterTag.create({ data: tag }).catch(() => { });
    }
    console.log(`✅ ${tags.length} filter tags seeded`);

    console.log('🎉 Seed complete!');
    console.log(`   Admin login: ${username} / ${password}`);
    console.log('   ⚠️  Change the admin password after first login!');
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
