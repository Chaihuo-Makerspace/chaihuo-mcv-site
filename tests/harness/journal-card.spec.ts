import { expect, test } from '@playwright/test';
import { formatYuqueCardTitle, formatYuqueJournalDate } from '../../src/lib/journal-card';

test.describe('formatYuqueCardTitle', () => {
  test('three-part title drops the head and a date-only segment', () => {
    expect(
      formatYuqueCardTitle('基地车日记｜2026.07.05-06｜伊吾 · 淖毛湖快闪 · 幻彩湖 · 哈密交接棒'),
    ).toBe('伊吾 · 淖毛湖快闪 · 幻彩湖 · 哈密交接棒');
  });

  test('four-part title keeps segments 3+ joined with " | "', () => {
    expect(formatYuqueCardTitle('基地车日记｜2026.07.05｜伊吾｜淖毛湖')).toBe('伊吾 | 淖毛湖');
  });

  test('two-part title headed 基地车日记 drops the head and the leading 20xx date', () => {
    expect(formatYuqueCardTitle('基地车日记｜2026.11.14～11.15 东莞-深圳：回深最后一站')).toBe(
      '东莞-深圳：回深最后一站',
    );
    expect(formatYuqueCardTitle('基地车日记|2026.8.17 长春站')).toBe('长春站');
    expect(formatYuqueCardTitle('基地车日记｜2026.10.25~26厦门～三明：在欢乐中')).toBe(
      '厦门～三明：在欢乐中',
    );
    expect(formatYuqueCardTitle('基地车日记｜2026.10.27三明～吉安：赣江边小记')).toBe(
      '三明～吉安：赣江边小记',
    );
  });

  test('a place sharing the date segment is kept', () => {
    expect(formatYuqueCardTitle('基地车日记|2026.0803 太原十二中｜35个席位的秒空')).toBe(
      '太原十二中 | 35个席位的秒空',
    );
  });

  test('two-part title headed 基地车日记 keeps a body that does not start with a date', () => {
    expect(formatYuqueCardTitle('基地车日记|48天·8000公里·9省：答案在路上')).toBe(
      '48天·8000公里·9省：答案在路上',
    );
  });

  test('two-part title not headed 基地车日记 is unchanged', () => {
    expect(formatYuqueCardTitle('路上见闻|2026.11.14 东莞')).toBe('路上见闻|2026.11.14 东莞');
  });

  test('single-part title is unchanged', () => {
    expect(formatYuqueCardTitle('2026.11.14 东莞-深圳：回深最后一站')).toBe(
      '2026.11.14 东莞-深圳：回深最后一站',
    );
    expect(formatYuqueCardTitle('基地车日记')).toBe('基地车日记');
  });

  test('half-width | and full-width ｜ both separate segments', () => {
    const half = formatYuqueCardTitle('基地车日记|2026.07.05|伊吾');
    const full = formatYuqueCardTitle('基地车日记｜2026.07.05｜伊吾');
    expect(half).toBe('伊吾');
    expect(full).toBe('伊吾');
    expect(half).toBe(full);

    const mixed = formatYuqueCardTitle('基地车日记|2026.11.14～11.15 东莞｜深圳');
    expect(mixed).toBe('东莞 | 深圳');
  });

  test('segments are trimmed and empty segments ignored', () => {
    expect(formatYuqueCardTitle(' 基地车日记 ｜ 2026.07.05 ｜ 伊吾 ')).toBe('伊吾');
  });
});

test.describe('formatYuqueJournalDate', () => {
  test('ISO date renders with dots', () => {
    expect(formatYuqueJournalDate('2026-11-14', 'zh')).toBe('2026.11.14');
    expect(formatYuqueJournalDate('2026-11-14', 'en')).toBe('2026.11.14');
  });

  test('null renders the locale placeholder', () => {
    expect(formatYuqueJournalDate(null, 'zh')).toBe('暂无日期');
    expect(formatYuqueJournalDate(null, 'en')).toBe('No date');
  });

  test('a non-ISO string passes through', () => {
    expect(formatYuqueJournalDate('2026.11.14', 'zh')).toBe('2026.11.14');
    expect(formatYuqueJournalDate('2026-1-4', 'zh')).toBe('2026-1-4');
    expect(formatYuqueJournalDate('待定', 'en')).toBe('待定');
  });
});
