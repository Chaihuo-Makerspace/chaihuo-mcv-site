import { ChevronDown, Mail, Sprout, Truck, Zap } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useState } from 'react';
import qrCoCreationImport from '@/assets/qr-co-creation.png';
import qrEmpowermentImport from '@/assets/qr-empowerment.png';
import type { Locale } from '@/i18n/index';
import { defaultViewport, fadeUp, springTransition, stagger } from './motion';

const qrCoCreation =
  typeof qrCoCreationImport === 'object' &&
  qrCoCreationImport !== null &&
  'src' in qrCoCreationImport
    ? (qrCoCreationImport as { src: string }).src
    : (qrCoCreationImport as string);
const qrEmpowerment =
  typeof qrEmpowermentImport === 'object' &&
  qrEmpowermentImport !== null &&
  'src' in qrEmpowermentImport
    ? (qrEmpowermentImport as { src: string }).src
    : (qrEmpowermentImport as string);

interface FaqGroup {
  label: string;
  items: { question: string; answer: string }[];
}

interface GuideContentProps {
  faqGroups: FaqGroup[];
  locale?: Locale;
  t: Record<string, string>;
}

export default function GuideContent({ faqGroups, locale = 'zh', t }: GuideContentProps) {
  const [openFAQs, setOpenFAQs] = useState<Set<string>>(new Set());

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-surface-card">
        {/* 标题区 */}
        <section className="pt-28 md:pt-32 pb-12 md:pb-14">
          <div className="page-rail">
            <motion.div variants={stagger(0.2)} initial="hidden" animate="visible">
              <motion.p
                className={`text-xs font-semibold text-neutral-500 mb-3 ${
                  locale === 'zh' ? 'tracking-[0.12em]' : 'tracking-[0.22em] uppercase'
                }`}
                variants={fadeUp}
                transition={springTransition}
              >
                {t['hero.subtitle']}
              </motion.p>
              <motion.h1
                className="text-4xl md:text-5xl font-bold tracking-tight text-neutral-900 mb-4"
                variants={fadeUp}
                transition={springTransition}
              >
                {t['hero.title']}
              </motion.h1>
              <motion.p
                className="text-base text-neutral-500 max-w-xl leading-relaxed"
                variants={fadeUp}
                transition={springTransition}
              >
                {t['hero.body']}
              </motion.p>
            </motion.div>
          </div>
        </section>

        {/* Participation Methods */}
        <section className="bg-neutral-50 py-20">
          <div className="page-rail">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              transition={springTransition}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-3">{t['methods.title']}</h2>
              <p className="text-neutral-500">{t['methods.subtitle']}</p>
            </motion.div>

            {/* 三卡并排 */}
            <motion.div
              variants={stagger(0.15)}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              className="grid md:grid-cols-3 gap-6 mb-12"
            >
              {/* 上车同行 */}
              <motion.div
                variants={fadeUp}
                transition={springTransition}
                whileHover={{ y: -4 }}
                className="flex flex-col bg-surface-card rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="p-7 md:p-8 flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="w-12 h-12 bg-neutral-100 rounded-xl flex items-center justify-center">
                      <Truck className="w-6 h-6 text-neutral-500" />
                    </div>
                    <span className="rounded-full bg-neutral-900 px-2.5 py-1 text-[11px] font-semibold text-brand">
                      {t['ride.finaleBadge']}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{t['ride.title']}</h3>
                  <p className="text-neutral-500 text-sm leading-relaxed mb-5">{t['ride.body']}</p>

                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                      <span className="text-neutral-700">{t['ride.role1']}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                      <span className="text-neutral-700">{t['ride.role2']}</span>
                    </div>
                  </div>

                  <div className="mt-auto pt-4">
                    <a
                      href={`mailto:business@chaihuo.org?subject=${encodeURIComponent(t['ride.applySubject'])}`}
                      className="inline-flex items-center gap-2 w-full justify-center py-3 px-5 rounded-full border border-neutral-300 text-neutral-800 font-medium hover:border-neutral-900 hover:text-neutral-900 transition-colors duration-200 cursor-pointer text-sm"
                    >
                      <Mail className="w-4 h-4" />
                      {t['ride.apply']}
                    </a>
                  </div>
                </div>
              </motion.div>

              {/* 在地共创 */}
              <motion.div
                variants={fadeUp}
                transition={springTransition}
                whileHover={{ y: -4 }}
                className="flex flex-col bg-surface-card rounded-2xl overflow-hidden shadow-sm ring-1 ring-brand/50 hover:shadow-md transition-shadow"
              >
                <div className="p-7 md:p-8 flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="w-12 h-12 bg-brand/10 rounded-xl flex items-center justify-center">
                      <Sprout className="w-6 h-6 text-brand-dark" />
                    </div>
                    <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-brand-foreground">
                      {t['local.openBadge']}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{t['cocreate.title']}</h3>
                  <p className="text-neutral-500 text-sm leading-relaxed mb-5">
                    {t['cocreate.body']}
                  </p>

                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                      <span className="text-neutral-700">{t['cocreate.role1']}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                      <span className="text-neutral-700">{t['cocreate.role2']}</span>
                    </div>
                  </div>

                  <div className="mt-auto pt-4">
                    <div className="rounded-xl bg-neutral-50 border border-neutral-200/80 p-4 flex flex-col items-center gap-2">
                      <img
                        src={qrCoCreation}
                        alt={t['cocreate.qrLabel']}
                        className="w-28 h-28 rounded-lg"
                      />
                      <span className="text-xs text-neutral-500">{t['cocreate.qrLabel']}</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* 在地赋能 */}
              <motion.div
                variants={fadeUp}
                transition={springTransition}
                whileHover={{ y: -4 }}
                className="flex flex-col bg-surface-card rounded-2xl overflow-hidden shadow-sm ring-1 ring-brand/50 hover:shadow-md transition-shadow"
              >
                <div className="p-7 md:p-8 flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="w-12 h-12 bg-brand/10 rounded-xl flex items-center justify-center">
                      <Zap className="w-6 h-6 text-brand-dark" />
                    </div>
                    <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-brand-foreground">
                      {t['local.openBadge']}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{t['empower.title']}</h3>
                  <p className="text-neutral-500 text-sm leading-relaxed mb-5">
                    {t['empower.body']}
                  </p>

                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                      <span className="text-neutral-700">{t['empower.role1']}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                      <span className="text-neutral-700">{t['empower.role2']}</span>
                    </div>
                  </div>

                  <div className="mt-auto pt-4">
                    <div className="rounded-xl bg-neutral-50 border border-neutral-200/80 p-4 flex flex-col items-center gap-2">
                      <img
                        src={qrEmpowerment}
                        alt={t['empower.qrLabel']}
                        className="w-28 h-28 rounded-lg"
                      />
                      <span className="text-xs text-neutral-500">{t['empower.qrLabel']}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* 统一说明 */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              transition={springTransition}
              className="bg-surface-card rounded-xl p-6 md:p-8 text-center text-sm text-neutral-500 leading-relaxed"
            >
              <p>
                <strong className="text-neutral-900">{t['apply.ride']}</strong>
                {t['apply.rideDetail']}
                <a
                  href="mailto:business@chaihuo.org"
                  className="text-brand hover:text-brand-hover transition-colors duration-200 mx-1"
                >
                  business@chaihuo.org
                </a>
                {t['apply.rideSubject']}
              </p>
              <p className="mt-2">
                <strong className="text-neutral-900">{t['apply.local']}</strong>
                {t['apply.localDetail']}
              </p>
            </motion.div>
          </div>
        </section>

        {/* FAQ Section — 分组展示 */}
        <section className="bg-surface-card py-20">
          <div className="page-rail">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              transition={springTransition}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-3">{t['faq.title']}</h2>
              <p className="text-neutral-500">{t['faq.subtitle']}</p>
            </motion.div>

            <motion.div
              variants={stagger(0.15)}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              className="space-y-10"
            >
              {faqGroups.map((group, gi) => (
                <motion.div key={group.label} variants={fadeUp} transition={springTransition}>
                  <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-4 pl-1">
                    {group.label}
                  </h3>
                  <div className="space-y-2">
                    {group.items.map((faq, ii) => {
                      const key = `${group.label}-${faq.question}`;
                      const isOpen = openFAQs.has(key);
                      const btnId = `faq-btn-${gi}-${ii}`;
                      const panelId = `faq-panel-${gi}-${ii}`;
                      return (
                        <div
                          key={key}
                          className="border border-neutral-300 rounded-lg overflow-hidden"
                        >
                          <button
                            type="button"
                            id={btnId}
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() =>
                              setOpenFAQs((prev) => {
                                const next = new Set(prev);
                                if (next.has(key)) next.delete(key);
                                else next.add(key);
                                return next;
                              })
                            }
                            className="w-full px-5 py-4 text-left flex items-center justify-between bg-surface-card hover:bg-neutral-50 transition-colors duration-200 cursor-pointer"
                          >
                            <span className="font-semibold pr-4">{faq.question}</span>
                            <ChevronDown
                              className={`w-4 h-4 shrink-0 text-neutral-500 transition-transform duration-300 ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div
                                id={panelId}
                                role="region"
                                aria-labelledby={btnId}
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3, ease: 'easeInOut' }}
                                className="overflow-hidden"
                              >
                                <div className="px-5 pb-5 pt-3 bg-neutral-50 border-t border-neutral-300">
                                  <p className="text-sm text-neutral-700 leading-relaxed">
                                    {faq.answer}
                                  </p>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
