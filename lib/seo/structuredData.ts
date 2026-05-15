export const SITE_URL  = 'https://marcusvance.com'
const BRAND            = 'Marcus Vance'
export const ORG_ID    = `${SITE_URL}/#org`
export const PERSON_ID = `${SITE_URL}/#marcus`
export const SITE_ID   = `${SITE_URL}/#site`

/** Organization + WebSite — used in root layout */
export function orgAndWebsite() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id':   ORG_ID,
        name:    BRAND,
        url:     SITE_URL,
        logo: {
          '@type':  'ImageObject',
          '@id':    `${SITE_URL}/#logo`,
          url:      `${SITE_URL}/images/logo.png`,
          width:    180,
          height:   60,
        },
        description: 'Premium online courses for entrepreneurs: digital marketing, funnels, and online business systems.',
        sameAs: [
          'https://twitter.com/marcusvance',
          'https://www.linkedin.com/in/marcusvance',
          'https://www.youtube.com/@marcusvance',
          'https://www.instagram.com/marcusvance',
        ],
        contactPoint: {
          '@type':           'ContactPoint',
          contactType:       'customer service',
          availableLanguage: ['English'],
          url:               `${SITE_URL}/contact`,
        },
      },
      {
        '@type':    'WebSite',
        '@id':      SITE_ID,
        url:        SITE_URL,
        name:       BRAND,
        publisher:  { '@id': ORG_ID },
        potentialAction: {
          '@type':       'SearchAction',
          target:        { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/courses?search={search_term_string}` },
          'query-input': 'required name=search_term_string',
        },
        inLanguage: 'en-US',
      },
    ],
  }
}

/** Person schema — Marcus Vance (instructor / author) */
export function personSchema() {
  return {
    '@context':  'https://schema.org',
    '@type':     'Person',
    '@id':       PERSON_ID,
    name:        BRAND,
    jobTitle:    'Digital Entrepreneur & Business Educator',
    url:         SITE_URL,
    image:       `${SITE_URL}/images/marcus-profile.png`,
    description: `${BRAND} has trained 12,400+ entrepreneurs in digital marketing, funnels, and online business since 2014.`,
    sameAs: [
      'https://twitter.com/marcusvance',
      'https://www.linkedin.com/in/marcusvance',
    ],
    worksFor:    { '@id': ORG_ID },
    knowsAbout:  ['Digital Marketing', 'Sales Funnels', 'Online Business', 'Copywriting', 'E-commerce'],
  }
}

interface CourseOpts {
  name: string
  description: string
  slug: string
  imageUrl: string
  category: string
}

export function courseSchema({ name, description, slug, imageUrl, category }: CourseOpts) {
  const img = imageUrl.startsWith('http') ? imageUrl : `${SITE_URL}${imageUrl}`
  return {
    '@context':          'https://schema.org',
    '@type':             'Course',
    name,
    description,
    url:                 `${SITE_URL}/courses/${slug}`,
    image:               img,
    provider:            { '@id': ORG_ID },
    instructor:          { '@id': PERSON_ID },
    educationalLevel:    'Intermediate',
    about:               { '@type': 'Thing', name: category },
    inLanguage:          'en',
    isAccessibleForFree: false,
    offers: {
      '@type':        'Offer',
      url:            `${SITE_URL}/pricing`,
      priceCurrency:  'USD',
      availability:   'https://schema.org/InStock',
    },
  }
}

interface ArticleOpts {
  title: string
  description: string
  slug: string
  imageUrl?: string
  datePublished: string
  dateModified?: string
}

export function articleSchema({ title, description, slug, imageUrl, datePublished, dateModified }: ArticleOpts) {
  return {
    '@context':   'https://schema.org',
    '@type':      'Article',
    headline:     title,
    description,
    url:          `${SITE_URL}/blog/${slug}`,
    image:        imageUrl ?? `${SITE_URL}/images/og-default.jpg`,
    datePublished,
    dateModified: dateModified ?? datePublished,
    author:       { '@id': PERSON_ID },
    publisher:    { '@id': ORG_ID },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/blog/${slug}` },
    inLanguage:   'en',
  }
}

interface BreadcrumbItem { name: string; url: string }

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type':    'BreadcrumbList',
    itemListElement: items.map(({ name, url }, i) => ({
      '@type':   'ListItem',
      position:  i + 1,
      name,
      item:      url.startsWith('http') ? url : `${SITE_URL}${url}`,
    })),
  }
}

interface FAQItem { question: string; answer: string }

export function faqSchema(items: FAQItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type':    'FAQPage',
    mainEntity: items.map(({ question, answer }) => ({
      '@type':        'Question',
      name:           question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }
}
