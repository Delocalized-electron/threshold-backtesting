import type { ReactNode } from 'react';
import { useDrawWhenSeen } from '../hooks/useDrawWhenSeen';
import { KeyLink } from './Key';

/* The header and footer of theaadil.com. Keep in step with landing-page. */

const SITE = 'https://theaadil.com';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="page">
      <Header />
      {children}
      <Footer />
    </div>
  );
}

function Header() {
  return (
    <header className="wrap top no-print">
      <a className="brand" href={`${SITE}/`}>
        theaadil.com
      </a>
      <nav aria-label="Main">
        <a className="nav-link" href={`${SITE}/#tools`}>
          <span>Tools</span>
        </a>
        <a className="nav-link" href={`${SITE}/about`}>
          <span>About</span>
        </a>
        <KeyLink className="key-nav" href={`${SITE}/contact`}>
          Contact
        </KeyLink>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="foot no-print">
      <div className="wrap">
        <div className="foot-ask">
          <div>
            <h2>Does a result look wrong?</h2>
            <p>Send the values you entered and the answer you expected.</p>
          </div>
          <KeyLink look="sun" large href={`${SITE}/contact`}>
            Get in touch
          </KeyLink>
        </div>
        <Wave />
        <div className="foot-end">
          <nav aria-label="Footer">
            <a className="link" href={`${SITE}/about`}>
              About
            </a>
            <a className="link" href={`${SITE}/contact`}>
              Contact
            </a>
            <a className="link" href={`${SITE}/privacy-policy`}>
              Privacy Policy
            </a>
            <a className="link" href={`${SITE}/terms-of-service`}>
              Terms and Disclaimer
            </a>
          </nav>
          <p>Independent tools by Aadil Khatri. Not affiliated with Chartink or NSE.</p>
        </div>
      </div>
    </footer>
  );
}

function Wave() {
  const [ref, drawing] = useDrawWhenSeen<HTMLDivElement>(0);
  return <div ref={ref} className={`wave ${drawing}`} aria-hidden="true" />;
}
