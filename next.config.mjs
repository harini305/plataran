const year = 'public, max-age=31536000, immutable';
export default {
  distDir: process.env.NEXT_DIST || '.next',
  images: { unoptimized: true },
  devIndicators: false,
  poweredByHeader: false,
  // Photos are cached for a year. Give an image a new file name when it changes.
  async headers() { return [{ source: '/img/:file*', headers: [{ key: 'Cache-Control', value: year }] }]; },
};
