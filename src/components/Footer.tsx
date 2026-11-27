import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-white/10">
      <div className="section-container py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="relative w-9 h-9 rounded-xl overflow-hidden bg-white">
                <Image src="/icon.png" alt="CoachingsNearMe" fill sizes="36px" className="object-cover" />
              </div>
              <div>
                <div className="font-display font-bold text-lg text-white leading-none">
                  {siteConfig.name}
                </div>
                <div className="text-[11px] text-primary-400 font-medium">
                  Public Release: {siteConfig.launchWindow}
                </div>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              India&apos;s student-first coaching discovery map, verified review platform, and daily
              batch workspace. Ground-truth mapping active in {siteConfig.launchCity}.
            </p>
            <div className="flex flex-wrap gap-2 text-xs">
              <a
                href={siteConfig.socials.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
              >
                X / Twitter
              </a>
              <a
                href={siteConfig.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
              >
                LinkedIn
              </a>
              <a
                href={siteConfig.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
              >
                GitHub
              </a>
            </div>
          </div>

          {/* Columns */}
          <div className="lg:col-span-3">
            <h4 className="font-display font-semibold text-sm text-white uppercase tracking-wider mb-4">
              Directory &amp; Tools
            </h4>
            <ul className="space-y-2.5 text-sm">
              {siteConfig.footerLinks.platform.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-slate-400 hover:text-white transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="font-display font-semibold text-sm text-white uppercase tracking-wider mb-4">
              Top Coaching Cities
            </h4>
            <ul className="space-y-2.5 text-sm">
              {siteConfig.footerLinks.topCities.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-slate-400 hover:text-white transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-display font-semibold text-sm text-white uppercase tracking-wider mb-4">
              Company &amp; Legal
            </h4>
            <ul className="space-y-2.5 text-sm">
              {siteConfig.footerLinks.company.slice(0, 2).map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-slate-400 hover:text-white transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
              {siteConfig.footerLinks.legal.slice(0, 3).map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-slate-400 hover:text-white transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            Built by {siteConfig.founder.displayName} &bull; Serving students across India
          </p>
          <p>&copy; {new Date().getFullYear()} CoachingsNearMe.in. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
