import { RevvedUpKidsLogo } from "@/components/branding/BrandLogos";
import { ArrowIcon } from "@/components/chatbot/Icons";
import { ChatWidget } from "@/components/chatbot/ChatWidget";
import { getRuntimeConfig, REVVED_UP_KIDS } from "@/lib/config";

const links = [
  { title: "Explore programs", path: "/programs/" },
  { title: "Check the public calendar", path: "/events/" },
  { title: "Contact Revved Up Kids", path: "/contact/" },
] as const;

export default function Home() {
  const widgetUrl = new URL("/widget-loader.js", getRuntimeConfig().siteUrl).href;
  const widgetSnippet = `<script async src="${widgetUrl}"></script>`;

  return (
    <div className="assistant-site">
      <header className="site-header">
        <a className="site-brand" href={REVVED_UP_KIDS.canonicalOrigin}>
          <RevvedUpKidsLogo className="site-logo" decorative priority />
          <span>Revved Up Kids</span>
        </a>
        <a className="site-home-link" href={REVVED_UP_KIDS.canonicalOrigin}>
          Visit website <ArrowIcon size={16} />
        </a>
      </header>

      <main className="assistant-layout">
        <section className="assistant-intro">
          <h1>Find the right <span>safety program.</span></h1>
          <p>
            Ask about classes for kids and teens, online safety training, or
            bringing a workshop to your school or organization.
          </p>
        </section>

        <div className="assistant-resources">
          <nav className="official-links" aria-label="Revved Up Kids resources">
            {links.map(({ title, path }) => (
              <a key={path} href={REVVED_UP_KIDS.canonicalOrigin + path}>
                {title} <ArrowIcon size={17} />
              </a>
            ))}
          </nav>

          <details className="widget-install">
            <summary>Install on the Revved Up Kids website</summary>
            <p>Paste this script once in the site-wide WordPress footer. It loads the chatbot in the lower-left corner.</p>
            <pre><code>{widgetSnippet}</code></pre>
          </details>
        </div>
      </main>
      <footer className="site-footer">
        <span>Chat prototype by LearnAI</span>
        <a href={REVVED_UP_KIDS.canonicalOrigin + "/privacy-policy-2/"}>Revved Up Kids privacy policy</a>
      </footer>
      <ChatWidget position="bottom-left" />
    </div>
  );
}
