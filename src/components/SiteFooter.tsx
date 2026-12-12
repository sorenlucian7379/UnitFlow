import React from 'react';
import { BrandLogo } from './BrandLogo';
import { PageRoute } from './InfoPages';

interface SiteFooterProps {
  onNavigate: (page: PageRoute, sectionId?: string) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ onNavigate }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Column 1: Brand & Short Bio */}
          <div className="space-y-3">
            <a
              href="./"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
            >
              <BrandLogo className="w-6 h-6" />
              <span>Metrik</span>
            </a>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-xs">
              Fast, privacy-first browser unit converter supporting global SI/imperial metrics, digital storage, and Indian regional land measurements locally on your device.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold tracking-wide text-zinc-900 dark:text-zinc-100">
              Quick Links
            </h2>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <a
                  href="./"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('home');
                  }}
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline underline-offset-4 transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('home', 'how-it-works');
                  }}
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline underline-offset-4 transition-colors"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('home', 'faq');
                  }}
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline underline-offset-4 transition-colors"
                >
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href="?page=about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('about');
                  }}
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline underline-offset-4 transition-colors"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="?page=contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('contact');
                  }}
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline underline-offset-4 transition-colors"
                >
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold tracking-wide text-zinc-900 dark:text-zinc-100">
              Legal
            </h2>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <a
                  href="?page=privacy"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('privacy');
                  }}
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline underline-offset-4 transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="?page=terms"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('terms');
                  }}
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline underline-offset-4 transition-colors"
                >
                  Terms of Use
                </a>
              </li>
              <li>
                <a
                  href="?page=disclaimer"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('disclaimer');
                  }}
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline underline-offset-4 transition-colors"
                >
                  Disclaimer
                </a>
              </li>
              <li>
                <a
                  href="./sitemap.xml"
                  className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline underline-offset-4 transition-colors"
                >
                  Sitemap
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <p>&copy; {currentYear} Metrik. All rights reserved.</p>
          <p>100% client-side processing &middot; Runs locally in your browser</p>
        </div>
      </div>
    </footer>
  );
};
