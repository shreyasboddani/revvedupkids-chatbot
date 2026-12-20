import { RevvedUpKidsLogo } from "@/components/branding/BrandLogos";
import { ArrowIcon } from "@/components/chatbot/Icons";
import { ChatWidget } from "@/components/chatbot/ChatWidget";
import { REVVED_UP_KIDS } from "@/lib/config";

const links = [
  { title: "Explore programs", path: "/programs/" },
  { title: "Check the public calendar", path: "/events/" },
  { title: "Contact Revved Up Kids", path: "/contact/" },
] as const;

export default function Home() {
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
          <a className="intro-chat-link" href="#assistant">Start chatting <ArrowIcon size={17} /></a>
          <nav className="official-links" aria-label="Revved Up Kids resources">
            {links.map(({ title, path }) => (
              <a key={path} href={REVVED_UP_KIDS.canonicalOrigin + path}>
                {title} <ArrowIcon size={17} />
              </a>
            ))}
          </nav>
        </section>

        <div className="home-chat" id="assistant">
          <ChatWidget variant="inline" initialOpen launcherVisible={false} />
        </div>
      </main>
      <footer className="site-footer">
        <span>Chat prototype by LearnAI</span>
        <a href={REVVED_UP_KIDS.canonicalOrigin + "/privacy-policy-2/"}>Revved Up Kids privacy policy</a>
      </footer>
    </div>
  );
}
