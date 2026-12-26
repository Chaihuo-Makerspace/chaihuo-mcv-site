import type { Locale } from '@/i18n/index';

/**
 * 语雀日记卡片的纯格式化函数。
 *
 * 抽到这里是为了让 /journals 页面组件只负责渲染与筛选：这些函数没有依赖
 * React 状态，也不读任何数据源，行为由下面的规则完整定义。
 */

// 「20xx」开头的日期，可带区间尾巴：2026.11.14 / 2026.0803 / 2026.07.05-06 / 2026.10.25~26 / 2026.11.14～11.15。
// 必须以四位年份起头，否则《…|48天·8000公里·9省…》里的 48 会被当成日期吃掉。
const LEADING_DATE = /^20\d{2}[\d.\-–/]+(?:\s*[~～]\s*\d[\d.\-–/]*)?\s*/;

/**
 * 语雀标题去头：摘掉「基地车日记」和紧随其后的日期（含日期区间），其余各段用 ` | ` 连接。
 *
 * 不以「基地车日记」开头的标题原样返回。`|` 与全角 `｜` 都算分隔符。
 * /journals 卡片和路线页故事流共用。
 */
export function formatYuqueCardTitle(title: string): string {
  const [head, second, ...rest] = title
    .split(/[|｜]/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (head !== '基地车日记' || !second) return title;
  return [second.replace(LEADING_DATE, ''), ...rest].filter(Boolean).join(' | ') || title;
}

/**
 * 卡片日期：`2026-11-14` → `2026.11.14`。
 *
 * 非 ISO 字符串原样返回；空值给本地化占位（`暂无日期` / `No date`）。
 */
export function formatYuqueJournalDate(value: string | null, locale: Locale): string {
  if (!value) return locale === 'en' ? 'No date' : '暂无日期';

  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return value;

  return `${match[1]}.${match[2]}.${match[3]}`;
}
