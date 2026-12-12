import React, { useState } from 'react';
import {
  ShieldCheck,
  Zap,
  Infinity as InfinityIcon,
  ChevronDown,
} from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const HOW_TO_STEPS = [
  {
    step: '01',
    title: 'Choose a category or search',
    description:
      'Pick any of the 11 measurement categories from the sidebar, or press ⌘K / / to type a natural query like "10 km to miles" or "5 bigha to sq ft".',
  },
  {
    step: '02',
    title: 'Type in either field',
    description:
      'Enter a number in the From or To box for instant bidirectional conversion. Swap units anytime with the center toggle.',
  },
  {
    step: '03',
    title: 'Compare, copy, or pin',
    description:
      'Adjust decimal precision or scientific notation, copy any result from the live comparison table, or pin frequent pairs for one-click access.',
  },
];

const FEATURES = [
  {
    icon: ShieldCheck,
    title: '100% Client-Side Privacy',
    description:
      'All calculations, preferences, and saved pairs run locally inside your browser. Zero inputs or files are ever uploaded to external servers.',
  },
  {
    icon: Zap,
    title: 'Instant Local Processing',
    description:
      'No waiting for server round-trips or page reloads. Results update on every keystroke with zero-jitter tabular numerals.',
  },
  {
    icon: InfinityIcon,
    title: 'Free & Unlimited Use',
    description:
      'No sign-up walls, no daily conversion caps, and full support for both global SI/imperial standards and Indian regional land units.',
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Are my inputs or files ever uploaded to a server?',
    answer:
      'No. Metrik runs 100% client-side in your browser using JavaScript. Your conversion values, preferences, pinned unit pairs, and recent history never leave your device.',
  },
  {
    question: 'Where are my pinned pairs and recent conversions saved?',
    answer:
      'They are stored locally in your browser via localStorage so they stay available when you revisit. You can clear your recent history or unpin pairs at any time with one click.',
  },
  {
    question: 'What standard does the Indian Land & Area category use?',
    answer:
      'It uses the widely adopted North Indian standard where 1 Gaj = 9 sq ft (1 sq yard), 1 Marla = 272.25 sq ft, 1 Kanal = 20 Marla (5,445 sq ft), 1 Standard Pucca Bigha = 27,225 sq ft (3,025 Gaj), and 1 Acre = 43,560 sq ft (8 Kanal). Because regional Bigha definitions vary across Indian states, always verify local revenue records for official land transactions.',
  },
  {
    question: 'What is the difference between Decimal (1000) and Binary (1024) storage?',
    answer:
      'Storage manufacturers and SI standards define 1 Kilobyte (KB) as 1,000 Bytes, whereas operating systems and IEC binary standards define 1 Kibibyte (KiB) as 1,024 Bytes. You can switch between both modes directly inside the Digital Storage converter.',
  },
  {
    question: 'Which browsers and devices are supported?',
    answer:
      'Metrik works on all modern desktop and mobile browsers—including Chrome, Safari, Edge, and Firefox—on Windows, macOS, Linux, iOS, and Android with full Dark and Light mode support.',
  },
];

export const TrustAndFaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-10 pt-4">
      {/* How to Use 3-Step Guide */}
      <section id="how-it-works" aria-labelledby="how-it-works-heading" className="space-y-4 scroll-mt-20">
        <div>
          <h2
            id="how-it-works-heading"
            className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100"
          >
            How to use Metrik
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Convert any unit pair in three fast steps—no submit buttons or page reloads.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HOW_TO_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
            >
              <div className="font-mono-tabular text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2">
                {item.step}
              </div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Use This Tool Feature Grid */}
      <section aria-labelledby="why-use-heading" className="space-y-4">
        <div>
          <h2
            id="why-use-heading"
            className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100"
          >
            Why use this tool?
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Engineered for accuracy, speed, and complete device-level privacy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-3">
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {feat.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section id="faq" aria-labelledby="faq-heading" className="space-y-4 scroll-mt-20">
        <div>
          <h2
            id="faq-heading"
            className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100"
          >
            Frequently asked questions
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Answers on privacy, measurement standards, and browser compatibility.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 divide-y divide-zinc-100 dark:divide-zinc-800 overflow-hidden shadow-xs">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
                  >
                    <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-400 dark:text-zinc-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
