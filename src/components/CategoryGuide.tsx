import React from 'react';
import { CATEGORIES } from '../data/units';
import { CategoryDefinition, CategoryId, DigitalMode } from '../types/converter';
import { getUnitDisplayInfo } from '../utils/conversion';

interface CategoryGuideProps {
  category: CategoryDefinition;
  digitalMode: DigitalMode;
  onSelectCategory: (id: CategoryId) => void;
}

export const CategoryGuide: React.FC<CategoryGuideProps> = ({
  category,
  digitalMode,
  onSelectCategory,
}) => {
  return (
    <article
      aria-labelledby="guide-heading"
      className="pt-6 border-t border-zinc-200 dark:border-zinc-800 space-y-6"
    >
      <div>
        <h2
          id="guide-heading"
          className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100"
        >
          {category.name} unit reference &amp; converter directory
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-3xl leading-relaxed">
          {category.description}. Enter values in either field for real-time conversion, adjust decimal precision, or switch to another measurement category below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section aria-labelledby="supported-units-heading" className="space-y-3">
          <h3
            id="supported-units-heading"
            className="text-sm font-semibold text-zinc-900 dark:text-zinc-100"
          >
            Supported {category.shortName} units
          </h3>
          <dl className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 border-y border-zinc-200/70 dark:border-zinc-800/80">
            {category.units.map((unit) => {
              const info = getUnitDisplayInfo(unit, category.id, digitalMode);
              return (
                <div
                  key={unit.id}
                  className="py-2.5 flex items-baseline justify-between gap-4 text-sm"
                >
                  <dt className="font-medium text-zinc-800 dark:text-zinc-200 shrink-0">
                    {info.name}{' '}
                    <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
                      ({info.symbol})
                    </span>
                  </dt>
                  <dd className="text-xs text-zinc-500 dark:text-zinc-400 text-right">
                    {unit.note ?? `Standard ${category.shortName.toLowerCase()} unit`}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>

        <section aria-labelledby="all-converters-heading" className="space-y-3">
          <h3
            id="all-converters-heading"
            className="text-sm font-semibold text-zinc-900 dark:text-zinc-100"
          >
            All unit converters
          </h3>
          <nav aria-label="All converter categories">
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
              {CATEGORIES.map((cat) => {
                const isActive = cat.id === category.id;
                return (
                  <li key={cat.id}>
                    <a
                      href={`?category=${cat.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectCategory(cat.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      className={`inline-flex items-baseline gap-1.5 text-sm transition-colors hover:underline underline-offset-4 ${
                        isActive
                          ? 'font-semibold text-blue-600 dark:text-blue-400'
                          : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span className="text-xs text-zinc-400 dark:text-zinc-500 tabular-nums">
                        ({cat.units.length})
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </section>
      </div>
    </article>
  );
};
