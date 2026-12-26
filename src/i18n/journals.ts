import { CAPTAINS_DIARY_PDF_STATS } from '@/config/downloads';
import type { Locale } from './index';

const { volumes, articles, stops, pages } = CAPTAINS_DIARY_PDF_STATS;

const journals: Record<Locale, Record<string, string>> = {
  zh: {
    title: '旅途日记',
    description: '柴火基地车的旅途日记 — 城市、人物、设备，从每一站的真实记录长出来。',
    'hero.subtitle': '车长与随车纪实',
    'hero.title': '旅途日记',
    'hero.body': '一站一篇，记录路上真实发生的事',
    'hero.meta': '{days} 天 · {km} 公里 · {cities} 城 · {provinces} 省 · {workshops} 场工作坊',
    'hero.download': '下载完整日记',
    'hero.downloadHint': `${volumes} 卷 · ${articles} 篇 · ${stops} 站 · ${pages} 页`,

    'featured.label': '站内双语深度纪实',
    'featured.read': '阅读全文',

    'filter.all': '全部',
    'filter.categoryAria': '按场景筛选日记',
    'filter.provinceAria': '按省份筛选日记',
    'filter.allProvinces': '全部省份',
    'filter.searchAria': '搜索日记',
    'filter.searchPlaceholder': '搜索标题、城市或省份…',
    'filter.resultCount': '匹配 {n} 篇',
    'filter.viewOnMap': '在路线图查看',
    'filters.reset': '清除筛选',

    'card.yuque': '查看语雀原稿',

    'empty.title': '该筛选下暂无日记',
    'empty.subtitle': '该筛选条件下暂无匹配日记，可清除筛选查看全部',

    'meta.city': '城市',
    'meta.date': '日期',
    'meta.activities': '现场活动',

    back: '返回旅途日记',
  },
  en: {
    title: 'Travel Journals',
    description:
      'Travel journals from the Chaihuo MCV — cities, people, equipment, grown from the real record of each stop.',
    'hero.subtitle': 'Journals',
    'hero.title': 'Travel Journals',
    'hero.body': 'One entry per stop, documenting what actually happened on the road',
    'hero.meta':
      '{days} days · {km} km · {cities} cities · {provinces} provinces · {workshops} workshops',
    'hero.download': 'Download the complete diary',
    'hero.downloadHint': `${volumes} vols · ${articles} essays · ${stops} stops · ${pages} pp`,

    'featured.label': 'In-Depth Bilingual Field Report',
    'featured.read': 'Read report',

    'filter.all': 'All',
    'filter.categoryAria': 'Filter journals by scene',
    'filter.provinceAria': 'Filter journals by province',
    'filter.allProvinces': 'All Provinces',
    'filter.searchAria': 'Search journals',
    'filter.searchPlaceholder': 'Search title, city, or province…',
    'filter.resultCount': '{n} matching entries',
    'filter.viewOnMap': 'View on route map',
    'filters.reset': 'Clear filters',

    'card.yuque': 'View original on Yuque',

    'empty.title': 'No journals match this filter',
    'empty.subtitle': 'No matching journals under this filter — clear filters to see all',

    'meta.city': 'City',
    'meta.date': 'Date',
    'meta.activities': 'On-site activities',

    back: 'Back to Journals',
  },
};

export default journals;
