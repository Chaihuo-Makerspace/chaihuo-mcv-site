// 视频分类英文映射（单一事实来源）：
// - scripts/sync-live-videos.mjs 在同步飞书 Base 时写入 *_en 字段
// - src/pages/{,en/}index.astro 在渲染时兜底翻译已入库但尚未重跑同步的中文标签

/** @type {Readonly<Record<string, string>>} */
export const VIDEO_CATEGORY_EN = Object.freeze({
  共创者: 'Makers',
  甘肃: 'Gansu',
  新疆: 'Xinjiang',
  'G318 · 川藏线': 'G318 · Sichuan–Tibet',
  内蒙古: 'Inner Mongolia',
  四川: 'Sichuan',
  贵州: 'Guizhou',
  广西: 'Guangxi',
  深圳: 'Shenzhen',
  宁夏: 'Ningxia',
  甘宁: 'Gansu–Ningxia',
  陕西: 'Shaanxi',
  山西: 'Shanxi',
  北京: 'Beijing',
  guizhou: 'Guizhou',
  江苏: 'Jiangsu',
  浙江: 'Zhejiang',
  山东: 'Shandong',
  合肥: 'Hefei',
  河南: 'Henan',
  东北: 'Northeast China',
  天津: 'Tianjin',
  湖北: 'Hubei',
  湖南: 'Hunan',
  福建: 'Fujian',
  江西: 'Jiangxi',
  安徽: 'Anhui',
  上海: 'Shanghai',
  广东: 'Guangdong',
  青海: 'Qinghai',
  西藏: 'Tibet',
  黑龙江: 'Heilongjiang',
  吉林: 'Jilin',
  辽宁: 'Liaoning',
  河北: 'Hebei',
});

/**
 * 英文站点下把视频分类的 `eyebrows` 与 `eyebrow` 翻译成英文（缺失映射时保留原值）。
 *
 * @template {{ eyebrow?: string; eyebrows?: string[] }} T
 * @param {T} video
 * @param {'zh' | 'en'} locale
 * @returns {T}
 */
export function localizeVideoCategories(video, locale) {
  if (locale !== 'en') return video;
  const sourceLabels =
    Array.isArray(video.eyebrows) && video.eyebrows.length > 0
      ? video.eyebrows
      : typeof video.eyebrow === 'string' && video.eyebrow.length > 0
        ? video.eyebrow
            .split(/[、,]/)
            .map((label) => label.trim())
            .filter(Boolean)
        : [];
  if (sourceLabels.length === 0) return video;
  const eyebrows = sourceLabels.map((label) =>
    Object.hasOwn(VIDEO_CATEGORY_EN, label) ? VIDEO_CATEGORY_EN[label] : label,
  );
  return /** @type {T} */ ({
    ...video,
    eyebrow: eyebrows.join(', '),
    eyebrows,
  });
}
