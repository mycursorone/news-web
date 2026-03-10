/** @type {import('next').NextConfig} */
const nextConfig = {
    // Allow images from API server
    images: {
        remotePatterns: [
            {
                protocol: 'http',
                hostname: '192.168.3.6',
                port: '4000',
            },
            {
                protocol: 'http',
                hostname: 'localhost',
                port: '4000',
            },
        ],
    },

    // Disable strict mode for smoother development
    reactStrictMode: false,

    // Allow cross-origin dev requests from LAN IP
    allowedDevOrigins: [
        'http://192.168.3.6:3000',
        'http://192.168.3.6',
    ],

    // API rewrites
    async rewrites() {
        return [
            {
                source: '/sitemap.xml',
                destination: 'http://192.168.3.6:4000/api/sitemap',
            },
        ];
    },
};

export default nextConfig;
