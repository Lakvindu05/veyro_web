import { useHead } from '@unhead/vue'
import { computed, type MaybeRefOrGetter, toValue } from 'vue'
import { useRoute } from 'vue-router'

import { site } from '../site'

export interface PageMeta {
  title: string
  description: string
  // Shown when the page is shared on social media (a /files/... URL)
  image?: string | null
  imageAlt?: string
  // Structured data (JSON-LD) for search engines and AI assistants
  schema?: Record<string, unknown>[]
  noindex?: boolean
  type?: 'website' | 'product'
}

// Turn a site path into a full URL once the live domain is known
export function absoluteUrl(path: string) {
  return site.url ? site.url + path : ''
}

// Title, description, social, canonical and structured data tags for a page. Pass a getter
// for pages whose details load later (a product), and the tags follow
export function usePageMeta(input: MaybeRefOrGetter<PageMeta>) {
  const route = useRoute()

  useHead(computed(() => {
    const { title, description, image, imageAlt, schema = [], noindex = false, type = 'website' } = toValue(input)
    const fullTitle = route.path === '/' ? title : `${title} | ${site.name}`
    const imageUrl = image ? absoluteUrl(image) : ''
    const pageUrl = absoluteUrl(route.path)

    return {
      // British English, so search engines show the site to the right audience
      htmlAttrs: { lang: 'en-GB' },
      title: fullTitle,
      meta: [
        { name: 'description', content: description },
        { property: 'og:title', content: fullTitle },
        { property: 'og:description', content: description },
        { property: 'og:type', content: type },
        { property: 'og:site_name', content: site.name },
        { property: 'og:locale', content: 'en_GB' },
        ...(pageUrl ? [{ property: 'og:url', content: pageUrl }] : []),
        ...(imageUrl
          ? [
              { property: 'og:image', content: imageUrl },
              { property: 'og:image:alt', content: imageAlt || title },
            ]
          : []),
        { name: 'twitter:card', content: imageUrl ? 'summary_large_image' : 'summary' },
        ...(noindex ? [{ name: 'robots', content: 'noindex' }] : []),
      ],
      link: pageUrl ? [{ rel: 'canonical', href: pageUrl }] : [],
      script: schema.map(data => ({
        type: 'application/ld+json',
        innerHTML: JSON.stringify({ '@context': 'https://schema.org', ...data }),
      })),
    }
  }))
}
