import Link from "next/link";

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

const footerLinks = {
  Discover: [
    { label: "Collection", href: "/collection" },
    { label: "Rare Species", href: "/collection/rare" },
    { label: "Botanical Journal", href: "#" },
  ],
  Service: [
    { label: "Shipping", href: "#" },
    { label: "Returns", href: "#" },
    { label: "Plant Care Consult", href: "#" },
    { label: "Contact", href: "#" },
  ],
};

const socials = [
  { href: "#", icon: InstagramIcon, label: "Instagram" },
  { href: "#", icon: FacebookIcon, label: "Facebook" },
];

export default function Footer() {
  return (
    <footer className="w-full mt-20 bg-surface-container-low">
      <div className="h-px bg-gradient-to-r from-transparent via-on-tertiary-container/40 to-transparent" />

      <div className="max-w-container-max mx-auto px-6 md:px-margin-desktop py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter">

          {/* Brand column */}
          <div className="md:col-span-1 flex flex-col gap-6">
            <Link
              href="/"
              className="flex items-center gap-2 w-fit hover:opacity-75 transition-opacity"
            >
              {/* Inline V icon — mirrors Navbar */}
              <svg viewBox="0 0 48 56" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 w-auto text-primary" aria-hidden="true">
                <path d="M24 18 C18 10, 8 8, 10 2 C10 2, 22 4, 26 16" fill="#6B7F5E" opacity="0.85" />
                <path d="M25 22 C30 14, 40 14, 38 8 C38 8, 28 10, 24 20" fill="#8A9E78" opacity="0.9" />
                <line x1="24" y1="38" x2="24" y2="20" stroke="#6B7F5E" strokeWidth="1.2" strokeLinecap="round" />
                <polyline points="6,8 24,38 42,8" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
              <span className="font-display-lg text-headline-md text-primary tracking-tight">
                Verdora
              </span>
            </Link>

            <p className="font-body-md text-on-surface-variant leading-relaxed max-w-[200px]">
              Curating greenery for the modern sanctuary since 2024.
            </p>

            {/* Social icons */}
            <div className="flex gap-3 mt-2">
              {socials.map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 flex items-center justify-center border border-outline-variant text-on-surface-variant hover:border-on-tertiary-container hover:text-on-tertiary-container transition-all duration-200"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Nav columns */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h4 className="font-label-sm text-label-sm uppercase tracking-widest text-primary mb-8">
                {section}
              </h4>
              <ul className="space-y-4">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="font-body-md text-on-surface-variant hover:text-on-tertiary-container transition-colors duration-200"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Newsletter */}
          <div>
            <h4 className="font-label-sm text-label-sm uppercase tracking-widest text-primary mb-8">
              Newsletter
            </h4>
            <p className="font-body-md text-on-surface-variant mb-6 leading-relaxed">
              Early access to rare species &amp; care guides.
            </p>
            <div className="flex flex-col gap-3">
              <input
                type="email"
                placeholder="Email Address"
                className="bg-background border border-outline-variant px-4 py-3 font-body-md text-primary placeholder:text-on-surface-variant/50 focus:outline-none focus:border-on-tertiary-container transition-colors"
              />
              <button className="bg-on-tertiary-container text-white font-label-sm text-label-sm uppercase tracking-widest px-4 py-3 hover:brightness-110 transition-all">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-8 border-t border-outline-variant/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="font-body-md text-on-surface-variant text-sm">
            © 2024 Verdora. All rights reserved.
          </p>
          <div className="flex gap-6">
            {["Privacy", "Terms", "Cookies"].map((item) => (
              <a
                key={item}
                href="#"
                className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors text-[10px]"
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}