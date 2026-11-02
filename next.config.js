/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client', 'bcryptjs'],
  },
  images: {
    // تم إضافة 'utfs.io' هنا للسماح بعرض أغلفة الكتب المرفوعة سحابياً
    domains: ['localhost', 'img.youtube.com', 'i.ytimg.com', 'utfs.io'],
    unoptimized: true,
  },
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    config.resolve.alias.encoding = false;
    return config;
  },
}

module.exports = nextConfig
