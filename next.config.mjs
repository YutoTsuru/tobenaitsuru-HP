/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        // 作品画像の実体は Vercel Blob にある。このホストだけを最適化の対象にする
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '1q5dw5wtleccdgmn.public.blob.vercel-storage.com',
            },
        ],
    },
    async headers() {
        return [
            {
                source: '/admin/:path*',
                headers: [
                    {
                        key: 'X-Frame-Options',
                        value: 'DENY'
                    },
                    {
                        key: 'X-Content-Type-Options',
                        value: 'nosniff'
                    },
                    {
                        key: 'X-XSS-Protection',
                        value: '1; mode=block'
                    },
                    {
                        key: 'Referrer-Policy',
                        value: 'strict-origin-when-cross-origin'
                    }
                ]
            }
        ];
    }
};

export default nextConfig;
