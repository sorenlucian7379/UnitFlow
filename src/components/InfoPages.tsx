import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Mail,
  Send,
  ShieldCheck,
} from 'lucide-react';

export type PageRoute =
  | 'home'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'disclaimer';

interface InfoPageProps {
  page: Exclude<PageRoute, 'home'>;
  onBackToTool: () => void;
  onNavigate: (page: PageRoute) => void;
}

const PageShell: React.FC<{
  title: string;
  subtitle: string;
  updatedLabel?: string;
  onBackToTool: () => void;
  children: React.ReactNode;
}> = ({ title, subtitle, updatedLabel, onBackToTool, children }) => (
  <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBackToTool}
        className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Tool
      </button>

      <header className="space-y-2 border-b border-zinc-200 dark:border-zinc-800 pb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 text-balance">
          {title}
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
          {subtitle}
        </p>
        {updatedLabel && (
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            {updatedLabel}
          </p>
        )}
      </header>
    </div>

    <div className="space-y-6 text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
      {children}
    </div>

    <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
      <button
        type="button"
        onClick={onBackToTool}
        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors whitespace-nowrap"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Tool
      </button>
    </div>
  </article>
);

const ContactForm: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!trimmedSubject) {
      setError('Please enter a subject for your message.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setError('Please write a message of at least 10 characters.');
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 p-6 space-y-3">
        <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-300 font-semibold">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>Message ready and validated</span>
        </div>
        <p className="text-sm text-emerald-800/90 dark:text-emerald-200/90">
          Thank you, {name.trim()}. Because Metrik operates without a backend server, you can also send your inquiry directly to{' '}
          <a
            href={`mailto:support@yourdomain.com?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(message.trim())}`}
            className="underline font-medium"
          >
            support@yourdomain.com
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => {
            setName('');
            setEmail('');
            setSubject('');
            setMessage('');
            setSubmitted(false);
          }}
          className="px-3.5 py-2 text-xs font-medium rounded-lg border border-emerald-300 dark:border-emerald-500/40 bg-white dark:bg-zinc-900 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/60 dark:hover:bg-zinc-800 transition-colors"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4 shadow-xs"
    >
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 px-4 py-3 rounded-lg border border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="contact-name"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-600/15"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-email"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-600/15"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-subject"
          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          Subject
        </label>
        <input
          id="contact-subject"
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Unit request, bug report, or feedback"
          className="w-full h-10 px-3 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-600/15"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-message"
          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us how we can help..."
          className="w-full p-3 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-600/15 resize-y"
        />
      </div>

      <button
        type="submit"
        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors"
      >
        <Send className="w-4 h-4" />
        Send Message
      </button>
    </form>
  );
};

export const InfoPages: React.FC<InfoPageProps> = ({
  page,
  onBackToTool,
  onNavigate,
}) => {
  if (page === 'about') {
    return (
      <PageShell
        title="About Us"
        subtitle="Fast, accurate, privacy-first browser utilities built for everyday precision."
        onBackToTool={onBackToTool}
      >
        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Our Mission
          </h2>
          <p>
            Metrik was built with a straightforward goal: to provide free, fast, and clutter-free browser utilities that respect your privacy. Everyday unit conversions shouldn't require bloated downloads, sign-up walls, or sending your inputs across remote servers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            100% Client-Side Architecture
          </h2>
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex items-start gap-3.5 shadow-xs">
            <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Every calculation, formula evaluation, and unit search runs locally on your device. No inputs, measurements, or user files are ever transmitted to or stored on an application server.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Built for Global &amp; Regional Accuracy
          </h2>
          <p>
            Whether you are an engineer converting pressure and energy metrics, a developer switching between decimal and binary digital storage, or a property buyer converting Indian land units such as Bigha, Kanal, Marla, and Gaj into Square Feet, Metrik gives you exact formulas, live comparison tables, and configurable decimal precision in one interface.
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Have a unit request or suggestion? Reach out on our{' '}
            <a
              href="?page=contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('contact');
              }}
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Contact Us
            </a>{' '}
            page.
          </p>
        </section>
      </PageShell>
    );
  }

  if (page === 'contact') {
    return (
      <PageShell
        title="Contact Us"
        subtitle="Questions, unit requests, or bug reports? Send us a note."
        onBackToTool={onBackToTool}
      >
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                Direct Support Email
              </div>
              <a
                href="mailto:support@yourdomain.com"
                className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline truncate block"
              >
                support@yourdomain.com
              </a>
            </div>
          </div>
        </div>

        <ContactForm />
      </PageShell>
    );
  }

  if (page === 'privacy') {
    return (
      <PageShell
        title="Privacy Policy"
        subtitle="How Metrik handles data, local browser storage, cookies, and third-party services."
        updatedLabel="Last updated: December 2026"
        onBackToTool={onBackToTool}
      >
        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            1. Local Browser Processing (No Server Uploads)
          </h2>
          <p>
            Metrik is designed as a client-side utility. Any values, conversions, or files processed using our web tools run entirely locally inside your browser. We do not upload, inspect, transmit, or store your entered values or files on external servers.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            2. Local Storage Preferences
          </h2>
          <p>
            To improve convenience across visits, Metrik saves your theme preference (Light/Dark), decimal precision settings, pinned unit pairs, and your last 10 conversions in your browser&apos;s <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800">localStorage</code>. This data stays exclusively on your device and can be cleared anytime through the tool UI or your browser settings.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            3. Cookies &amp; Analytics
          </h2>
          <p>
            When deployed on public web hosting, third-party analytics services (such as Google Analytics) may use cookies or anonymous browser telemetry to measure aggregate traffic, page views, and performance metrics. These analytics do not receive the numbers or files you convert inside the tool.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            4. Third-Party Advertising (e.g., Google AdSense)
          </h2>
          <p>
            Third-party ad networks (such as Google AdSense), if enabled on the site, may use cookies or web beacons to serve relevant advertisements based on prior visits to this or other websites. You can manage or opt out of personalized advertising through your browser cookie controls or Google&apos;s Ad Settings.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            5. Contact Regarding Privacy
          </h2>
          <p>
            If you have questions about this Privacy Policy, please reach out via{' '}
            <a
              href="mailto:support@yourdomain.com"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              support@yourdomain.com
            </a>{' '}
            or our{' '}
            <a
              href="?page=contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('contact');
              }}
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Contact page
            </a>
            .
          </p>
        </section>
      </PageShell>
    );
  }

  if (page === 'terms') {
    return (
      <PageShell
        title="Terms of Use"
        subtitle="Guidelines governing your access to and use of Metrik."
        updatedLabel="Last updated: December 2026"
        onBackToTool={onBackToTool}
      >
        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using Metrik, you agree to be bound by these Terms of Use. If you do not agree with any part of these terms, please discontinue using the website.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            2. Acceptable Use
          </h2>
          <p>
            You may use Metrik freely for personal, educational, and commercial calculation workflows. You agree not to misuse the service, attempt automated scraping that disrupts static hosting availability, or reverse-engineer site assets for deceptive redistribution.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            3. Intellectual Property
          </h2>
          <p>
            The Metrik brand name, interface design, custom icons, and compiled source materials are protected by applicable intellectual property laws unless otherwise licensed.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            4. Service Availability (&ldquo;As-Is&rdquo;)
          </h2>
          <p>
            Metrik is provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis without warranties of any kind, whether express or implied, including merchantability, fitness for a particular purpose, or uninterrupted availability.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            5. Limitation of Liability
          </h2>
          <p>
            To the fullest extent permitted by law, Metrik and its maintainers shall not be liable for any direct, indirect, incidental, or consequential damages arising from reliance on conversion outputs or temporary service unavailability.
          </p>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell
      title="Disclaimer"
      subtitle="Important accuracy notes for general utility and regional measurement conversions."
      updatedLabel="Last updated: December 2026"
      onBackToTool={onBackToTool}
    >
      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          General Utility Purpose
        </h2>
        <p>
          All calculators, unit conversions, and reference formulas on Metrik are provided strictly for general utility, educational, and informational purposes. While we strive for mathematical precision, rounding behavior or browser floating-point limits may affect edge-case outputs.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Regional Land &amp; Critical Measurements
        </h2>
        <p>
          Traditional Indian land units—such as Bigha, Kanal, Marla, and Gaj—can vary by state, district, or historical revenue settlement. Always cross-verify critical engineering, scientific, medical, financial, or legal land-registry figures against official standards or licensed professionals.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Keep Backups of Important Files &amp; Data
        </h2>
        <p>
          Because browser utilities rely on client-side memory and local storage, clearing browser data or switching devices removes saved preferences and conversion history. Users should always retain independent backups of important documents, spreadsheets, and project files before relying on any web utility.
        </p>
      </section>
    </PageShell>
  );
};
