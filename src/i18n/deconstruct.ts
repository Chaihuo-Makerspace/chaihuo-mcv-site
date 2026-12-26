import { PROJECT_PLANNED_DAYS } from '@/config/project';
import type { Locale } from './index';

const deconstruct: Record<Locale, Record<string, string>> = {
  zh: {
    title: '解构基地车',
    description:
      '深入了解普罗米修斯号——为荒野而生的移动 AI 实验室：车载技术、合作伙伴共创、开源改装与路线图。',
    'hero.subtitle': '让科技随手可得',
    'hero.title': '普罗米修斯号',
    'hero.body':
      '一台为荒野而生的移动 AI 实验室——把技术带到更远、更广阔的地方，让更多人享受到科技的进步。',
    'hero.imageAlt': '普罗米修斯号车载技术全景图',

    'specs.range': '纯电续航',
    'specs.height': '车内净高',
    'specs.battery': '应急电源',
    'specs.compute': 'AI 算力',
    'specs.comms': '通讯',
    'specs.fabValue': '3D打印 · CNC',
    'specs.fab': '制造中心',

    'tech.eyebrow': '实车验证装备',
    'tech.title': '车载技术',
    'tech.subtitle': '六大模块，构成一台开到哪里都能工作的移动 AI 实验室',
    'tech.viewSolution': '查看完整方案',
    'tech.proofStop': '实地记录：{city}',

    'equipment.eyebrow': '整车配置清单',
    'equipment.title': '车载装备清单',
    'equipment.subtitle': '三大系统、十二项核心装备，覆盖边缘计算、数字加工与离网能源',

    'companion.eyebrow': '具身智能伙伴',

    'cocreate.eyebrow': '我们希望吸引谁',
    'cocreate.title': '合作伙伴共创',
    'cocreate.subtitle': '从技术演示到方案培训，教会当地人使用——让方案在当地生长',
    'cocreate.logic1.title': '技术演示与科普',
    'cocreate.logic1.desc':
      '基地车开到现场，把车载技术和真实方案演示给大家看，让更多人先看见、先了解。',
    'cocreate.logic2.title': '方案培训',
    'cocreate.logic2.desc':
      '依托柴火创客学院 M0–M5 课程体系，围绕真实设备与方案做培训，教会你怎么用。',
    'cocreate.logic3.title': '在当地长出方案',
    'cocreate.logic3.desc': '教会当地人使用技术，让每个社区、每片土地都能长出属于自己的解决方案。',
    'cocreate.directionsTitle': '我们呼唤这样的朋友',
    'cocreate.courseLink': '查看课程详情',
    'cocreate.courseScenarios': '关联场景',
    'cocreate.programsTitle': '共创方案',
    'cocreate.programsSubtitle': `第一季 ${PROJECT_PLANNED_DAYS} 天已完成实车验证。有场景、有需求，或想在当地开展培训与合作，联系我们继续共建`,
    'cocreate.cta': '了解合作方式',

    'opensource.eyebrow': '我们未来要做什么',
    'opensource.title': '开源改装与路线图',
    'opensource.subtitle':
      '整车改装的全部过程已经开源——我们呼唤更多朋友，把这套方案复制到更多地方，产生更大的影响力',
    'opensource.github': '在 GitHub 上关注改装进展',

    'cases.title': '改装手记',
    'cases.viewAll': '前往语雀查看全部',
    'cases.viewAllMobile': '前往语雀查看全部手记',

    'cta.title': '想把普罗米修斯号的经验带到本地？',
    'cta.body': `第一季 ${PROJECT_PLANNED_DAYS} 天已收官，在地共创、方案培训与开源复刻持续开放`,
    'cta.button': '查看上车指南',
  },
  en: {
    title: 'Deconstruct',
    description:
      'Discover Prometheus — a mobile AI lab born for the wilderness: onboard technology, partner co-creation, open-source modding and roadmap.',
    'hero.subtitle': 'Technology Within Reach',
    'hero.title': 'Prometheus',
    'hero.body':
      'A mobile AI lab born for the wilderness — carrying technology farther and wider, so more people can share in its progress.',
    'hero.imageAlt': 'Full technology map of the Prometheus vehicle',

    'specs.range': 'EV Range',
    'specs.height': 'Interior Height',
    'specs.battery': 'Emergency Power',
    'specs.compute': 'AI Compute',
    'specs.comms': 'Connectivity',
    'specs.fabValue': '3D Printing · CNC',
    'specs.fab': 'Fab Center',

    'tech.eyebrow': 'Field-tested onboard tech',
    'tech.title': 'Onboard Technology',
    'tech.subtitle': 'Six modules that make a mobile AI lab work wherever it drives',
    'tech.viewSolution': 'View full solution',
    'tech.proofStop': 'Field stop: {city}',

    'equipment.eyebrow': 'Hardware Manifest',
    'equipment.title': 'Onboard Equipment Manifest',
    'equipment.subtitle':
      'Three systems and twelve core units spanning edge compute, digital fabrication, and off-grid power',

    'companion.eyebrow': 'Embodied AI Companion',

    'cocreate.eyebrow': 'Who we want to attract',
    'cocreate.title': 'Partner Co-creation',
    'cocreate.subtitle':
      'From tech demos to solution training — we teach local people to use the technology, so solutions grow where they live',
    'cocreate.logic1.title': 'Tech Demos & Outreach',
    'cocreate.logic1.desc':
      'The vehicle drives on site to demo the onboard tech and real solutions — so more people see and understand them first.',
    'cocreate.logic2.title': 'Solution Training',
    'cocreate.logic2.desc':
      'Hands-on training around real devices and solutions, built on the Chaihuo Maker Academy M0–M5 course system.',
    'cocreate.logic3.title': 'Grow solutions locally',
    'cocreate.logic3.desc':
      'Teach local people to use the technology, so every community can grow solutions of its own.',
    'cocreate.directionsTitle': "Friends we're calling for",
    'cocreate.courseLink': 'View course',
    'cocreate.courseScenarios': 'Related scenarios',
    'cocreate.programsTitle': 'How Co-creation Works',
    'cocreate.programsSubtitle': `Season One proved this mobile AI setup across ${PROJECT_PLANNED_DAYS} days on the road. Have a local scenario, training need, or partnership idea? Reach out to build together`,
    'cocreate.cta': 'Explore partnership options',

    'opensource.eyebrow': "What we'll do next",
    'opensource.title': 'Open-source Modding & Roadmap',
    'opensource.subtitle':
      'The entire conversion process is open source — we call on more friends to replicate it in more places, for a bigger impact',
    'opensource.github': 'Follow the build on GitHub',

    'cases.title': 'Modification Log',
    'cases.viewAll': 'View all on Yuque',
    'cases.viewAllMobile': 'View all logs on Yuque',

    'cta.title': 'Want to bring Prometheus to your community?',
    'cta.body': `Season One wrapped after ${PROJECT_PLANNED_DAYS} days. Local co-creation, hands-on training, and open-source replication remain open.`,
    'cta.button': 'See How to Join',
  },
};

export default deconstruct;
