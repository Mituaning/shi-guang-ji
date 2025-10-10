// Service Worker 配置优化
// 提供更好的离线体验和缓存策略

const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  reloadOnOnline: true,
  disable: process.env.NODE_ENV === 'development',
  buildExcludes: [/middleware-manifest\.json$/],

  // 缓存策略配置
  runtimeCaching: [
    // 页面缓存 - 网络优先，回退到缓存
    {
      urlPattern: /^https:.*\/$/,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'pages-cache',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 24 * 60 * 60, // 24小时
        },
        networkTimeoutSeconds: 3,
      },
    },

    // API 缓存 - 网络优先，快速超时
    {
      urlPattern: /^https:.*\/api\/.*/,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'api-cache',
        networkTimeoutSeconds: 2,
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 5 * 60, // 5分钟
        },
        cacheableResponse: {
          statuses: [0, 200],
        },
      },
    },

    // 静态资源缓存 - 缓存优先
    {
      urlPattern: /\.(js|css|woff2?|ttf|otf|eot)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'static-resources',
        expiration: {
          maxEntries: 200,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30天
        },
      },
    },

    // 图片缓存 - 缓存优先
    {
      urlPattern: /\.(png|jpg|jpeg|svg|gif|webp|ico)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'image-cache',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30天
        },
      },
    },

    // Supabase 存储缓存
    {
      urlPattern: /^https:.*\.supabase\.co\/storage\/.*/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'supabase-storage',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 7 * 24 * 60 * 60, // 7天
        },
      },
    },

    // 字体缓存
    {
      urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'google-fonts',
        expiration: {
          maxEntries: 30,
          maxAgeSeconds: 365 * 24 * 60 * 60, // 1年
        },
      },
    },
  ],

  // 离线页面配置
  fallbacks: {
    document: '/offline',
  },
})

module.exports = withPWA