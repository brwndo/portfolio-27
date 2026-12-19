import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  // Static HTML export, deployed to S3 + CloudFront.
  output: 'export',
  // /work/acme -> /work/acme/index.html, matched by the CloudFront rewrite function.
  trailingSlash: true,
  // Images are pre-sized by scripts/media and served from media.brawndo.xyz.
  images: {unoptimized: true},
  experimental: {
    optimizePackageImports: ['@astryxdesign/core'],
  },
};

export default nextConfig;
