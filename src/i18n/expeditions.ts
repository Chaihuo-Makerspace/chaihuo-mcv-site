import type { Locale } from './index';

const expeditions: Record<Locale, Record<string, string>> = {
  zh: {
    'status.live': '进行中',
    'status.archived': '已归档',
    'status.upcoming': '筹备中',

    'bar.label': '全部航程档案',
    'deconstruct.archiveLink': '查看首航完整档案',
    'vessel.switcherLabel': '切换载具',

    'dossier.eyebrow': '航程档案',
    'dossier.period': '航程周期',
    'dossier.pdf': '下载完整车长日记 PDF',
    'dossier.pdfHint': '{volumes} 卷 · {articles} 篇 · {stops} 站 · {pages} 页',

    'dossier.metric.days': '天',
    'dossier.metric.cities': '座城市',
    'dossier.metric.provinces': '个省份',
    'dossier.metric.workshops': '场工作坊',
    'dossier.metric.journals': '篇现场日记',

    'dossier.quick.route': '打开完整互动地图',
    'dossier.quick.journals': '浏览全部现场日记',
    'dossier.quick.deconstruct': '查看载具硬件解构',

    'route.eyebrow': '闭环路线',
    'route.title': '走过的每一站',
    'route.subtitle': '从 {origin} 出发，再回到 {origin}，全程路线与记录已归档。',
    'route.previewAria': '{title} 闭环路线预览',
    'route.legendVisited': '已抵达',
    'route.legendFinish': '出发 / 收官',
    'route.legendPlanned': '计划中',
    'route.cta': '在互动地图中查看',

    'vessel.eyebrow': '载具档案',
    'vessel.specsTitle': '载具参数与装备清单',
    'vessel.equipmentTitle': '车载装备清单',
    'vessel.equipmentSubtitle': '三大系统、{count} 项核心装备',

    'meta.titleSuffix': '航程档案',
    'meta.description':
      '{vessel}「{title}」完整航程档案：{days} 天、{km} {distanceUnit}、{cities} 座城市、{provinces} 个省份与 {journals} 篇现场日记。',
  },
  en: {
    'status.live': 'Live',
    'status.archived': 'Archived',
    'status.upcoming': 'Upcoming',

    'bar.label': 'Expedition archives',
    'deconstruct.archiveLink': 'View inaugural tour archive',
    'vessel.switcherLabel': 'Select vessel',

    'dossier.eyebrow': 'Expedition Dossier',
    'dossier.period': 'Expedition dates',
    'dossier.pdf': "Download complete captain's diary PDF",
    'dossier.pdfHint': '{volumes} vols · {articles} essays · {stops} stops · {pages} pp',

    'dossier.metric.days': 'days',
    'dossier.metric.cities': 'cities',
    'dossier.metric.provinces': 'provinces',
    'dossier.metric.workshops': 'workshops',
    'dossier.metric.journals': 'field journals',

    'dossier.quick.route': 'Open interactive map',
    'dossier.quick.journals': 'Browse all field journals',
    'dossier.quick.deconstruct': 'View vessel breakdown',

    'route.eyebrow': 'Closed-loop route',
    'route.title': 'Every stop along the loop',
    'route.subtitle': 'Started and finished in {origin}. The full route and logs are archived.',
    'route.previewAria': '{title} closed-loop route preview',
    'route.legendVisited': 'Visited',
    'route.legendFinish': 'Start / Finish',
    'route.legendPlanned': 'Planned',
    'route.cta': 'Explore on interactive map',

    'vessel.eyebrow': 'Vessel profile',
    'vessel.specsTitle': 'Core specs & equipment manifest',
    'vessel.equipmentTitle': 'Onboard equipment manifest',
    'vessel.equipmentSubtitle': 'Three systems, {count} core units',

    'meta.titleSuffix': 'Expedition Archive',
    'meta.description':
      'Complete archive for {vessel} ({title}): {days} days, {km} {distanceUnit}, {cities} cities, {provinces} provinces, and {journals} field journals.',
  },
};

export default expeditions;
