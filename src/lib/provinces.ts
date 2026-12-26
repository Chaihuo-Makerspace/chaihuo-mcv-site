import type { Locale } from '@/i18n/index';

const PROVINCE_LABELS: Record<string, Record<Locale, string>> = {
  北京市: { zh: '北京', en: 'Beijing' },
  天津市: { zh: '天津', en: 'Tianjin' },
  上海市: { zh: '上海', en: 'Shanghai' },
  重庆市: { zh: '重庆', en: 'Chongqing' },
  河北省: { zh: '河北', en: 'Hebei' },
  山西省: { zh: '山西', en: 'Shanxi' },
  辽宁省: { zh: '辽宁', en: 'Liaoning' },
  吉林省: { zh: '吉林', en: 'Jilin' },
  黑龙江省: { zh: '黑龙江', en: 'Heilongjiang' },
  江苏省: { zh: '江苏', en: 'Jiangsu' },
  浙江省: { zh: '浙江', en: 'Zhejiang' },
  安徽省: { zh: '安徽', en: 'Anhui' },
  福建省: { zh: '福建', en: 'Fujian' },
  江西省: { zh: '江西', en: 'Jiangxi' },
  山东省: { zh: '山东', en: 'Shandong' },
  河南省: { zh: '河南', en: 'Henan' },
  湖北省: { zh: '湖北', en: 'Hubei' },
  湖南省: { zh: '湖南', en: 'Hunan' },
  广东省: { zh: '广东', en: 'Guangdong' },
  海南省: { zh: '海南', en: 'Hainan' },
  四川省: { zh: '四川', en: 'Sichuan' },
  贵州省: { zh: '贵州', en: 'Guizhou' },
  云南省: { zh: '云南', en: 'Yunnan' },
  陕西省: { zh: '陕西', en: 'Shaanxi' },
  甘肃省: { zh: '甘肃', en: 'Gansu' },
  青海省: { zh: '青海', en: 'Qinghai' },
  广西壮族自治区: { zh: '广西', en: 'Guangxi' },
  内蒙古自治区: { zh: '内蒙古', en: 'Inner Mongolia' },
  西藏自治区: { zh: '西藏', en: 'Tibet' },
  宁夏回族自治区: { zh: '宁夏', en: 'Ningxia' },
  新疆维吾尔自治区: { zh: '新疆', en: 'Xinjiang' },
  香港特别行政区: { zh: '香港', en: 'Hong Kong' },
  澳门特别行政区: { zh: '澳门', en: 'Macao' },
  台湾省: { zh: '台湾', en: 'Taiwan' },
};

const PROVINCE_SUFFIX_RE = /(?:壮族|回族|维吾尔)?自治区$|特别行政区$|[省市]$/;

/** Compact localized province label (falls back to suffix-trimmed input). */
export function formatProvinceLabel(province: string | undefined, locale: Locale): string {
  const trimmed = province?.trim();
  if (!trimmed) return '';
  const mapped = PROVINCE_LABELS[trimmed];
  if (mapped) return mapped[locale];
  return trimmed.replace(PROVINCE_SUFFIX_RE, '');
}
