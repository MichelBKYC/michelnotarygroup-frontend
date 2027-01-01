const staging=process.env.BUILD_TARGET==='staging'
export default defineNuxtConfig({
  nitro: {
    preset: 'cloudflare_module',
    cloudflare: { deployConfig: true, wrangler: staging ? {
      name: 'michelnotary-staging', workers_dev: false, preview_urls: false, keep_vars: true,
      r2_buckets: [{binding:'CATALOG_STAGING',bucket_name:'michelnotary-staging'}]
    } : {name:'michelnotarygroup-frontend',keep_vars:true,r2_buckets:[{binding:'CATALOG_PRODUCTION',bucket_name:'michelnotary-production'}]} }
  },
  ssr: false,

  routeRules: {
    '/': {
      redirect: '/home'
    }
  },

  compatibilityDate: '2025-07-15',

  devtools: {
    enabled: true
  },

  modules: [
    '@nuxt/icon',
    '@nuxt/image',
    '@nuxtjs/sitemap',
    '@nuxtjs/robots'
  ],

  site: {
    url: staging ? 'https://staging.michelnotary.com/' : 'https://michelnotary.com/',
    name: 'The Michel Notary Group'
  },

  sitemap: {
    exclude: ['/']
  },

  robots: {
    disallow: staging ? ['/'] : [],
    sitemap: [
      ...(staging ? [] : ['https://michelnotary.com/sitemap.xml'])
    ]
  },

  css: [
    '~/assets/css/main.css',
    '~/assets/css/site-dark.css'
  ],

  runtimeConfig: {
    enquirySmtpHost: process.env.SMTP_HOST,
    enquirySmtpPort: process.env.SMTP_PORT,
    enquirySmtpUser: process.env.SMTP_USER,
    enquirySmtpPassword: process.env.SMTP_PASS,
    enquiryFrom: process.env.SMTP_FROM,
    enquiryTo: process.env.CONTACT_EMAIL
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'en-US'
      },

      title: 'The Michel Notary Group | Atlanta Mobile Notary',

      meta: [
        {
          name: 'description',
          content:
            'Professional and convenient mobile notary services throughout the Atlanta metro area.'
        },
        {
          name: 'robots',
          content: staging ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'
        },
        {
          name: 'theme-color',
          content: '#03113c'
        }
      ],

      link: [
        {
          rel: 'icon',
          href: '/favicon.ico'
        },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '32x32',
          href: '/favicon-32x32.png'
        },
        {
          rel: 'apple-touch-icon',
          sizes: '180x180',
          href: '/apple-touch-icon.png'
        }
      ]
    }
  }
})