import type { Locale } from '@/i18n/index';

const ORG_ID = 'https://www.chaihuo.org';

export interface JournalIndexItem {
  title: string;
  url: string;
  date?: string | null;
  cityLabel?: string | null;
  coverImage?: string | null;
  sceneLabel?: string | null;
}

export interface JournalsIndexSeoInput {
  pageUrl: string;
  title: string;
  description: string;
  locale: Locale;
  sourceUrl?: string;
  items: JournalIndexItem[];
}

/**
 * 日记列表页的 CollectionPage + ItemList + BreadcrumbList（基于语雀同步索引）。
 *
 * 语雀正文在站外域名，sitemap.xml 不应放入跨域链接；这里通过结构化数据把
 * 官网列表页、全部语雀文章外链、日期与地点关联起来，供搜索与生成式引擎读取。
 */
export function journalsIndexJsonLd(input: JournalsIndexSeoInput): Record<string, unknown>[] {
  const { pageUrl, title, description, locale, sourceUrl, items } = input;
  const origin = new URL(pageUrl).origin;
  const prefix = locale === 'en' ? '/en' : '';
  const isZh = locale === 'zh';
  const listId = `${pageUrl}#list`;

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${pageUrl}#collection`,
      url: pageUrl,
      name: title,
      description,
      inLanguage: isZh ? 'zh-CN' : 'en',
      publisher: { '@id': ORG_ID },
      isPartOf: {
        '@type': 'WebSite',
        url: `${origin}${prefix}/`,
      },
      ...(sourceUrl ? { sameAs: sourceUrl } : {}),
      mainEntity: { '@id': listId },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': listId,
      name: title,
      numberOfItems: items.length,
      itemListOrder: 'https://schema.org/ItemListOrderDescending',
      itemListElement: items.map((item, idx) => {
        const image = item.coverImage ? new URL(item.coverImage, origin).href : undefined;
        return {
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'BlogPosting',
            headline: item.title,
            url: item.url,
            ...(item.date && /^\d{4}-\d{2}-\d{2}$/.test(item.date)
              ? { datePublished: item.date }
              : {}),
            ...(image ? { image } : {}),
            ...(item.cityLabel
              ? { contentLocation: { '@type': 'Place', name: item.cityLabel } }
              : {}),
            ...(item.sceneLabel ? { articleSection: item.sceneLabel } : {}),
            author: { '@id': ORG_ID },
            publisher: { '@id': ORG_ID },
          },
        };
      }),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: isZh ? '首页' : 'Home',
          item: `${origin}${prefix}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: title,
          item: pageUrl,
        },
      ],
    },
  ];
}
