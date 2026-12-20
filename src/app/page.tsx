import { RevvedUpKidsLogo } from "@/components/branding/BrandLogos";
import { ArrowIcon, ChatIcon } from "@/components/chatbot/Icons";
import { ChatWidget } from "@/components/chatbot/ChatWidget";
import { WidgetInstallSnippet } from "@/components/integration/WidgetInstallSnippet";
import { getRuntimeConfig, REVVED_UP_KIDS } from "@/lib/config";

const site = REVVED_UP_KIDS.canonicalOrigin;
const wpCodePlugin = "https://wordpress.org/plugins/insert-headers-and-footers/";
const wpCodeDocs = "https://wpcode.com/docs/using-the-global-header-footer-settings/";

const topics = [
  {
    title: "Programs and ages",
    question: "Which safety workshops are available for teens?",
    link: "Explore programs",
    path: "/programs/",
  },
  {
    title: "Public classes and events",
    question: "Where can I see upcoming public training sessions?",
    link: "See the public calendar",
    path: "/events/",
  },
  {
    title: "Group training",
    question: "How can our school request a workshop?",
    link: "Contact Revved Up Kids",
    path: "/contact/",
  },
] as const;

export default function Home() {
  const widgetUrl = new URL("/widget-loader.js", getRuntimeConfig().siteUrl);
  const widgetSnippet = `<script async src="${widgetUrl.href}"></script>`;

  return (
    <div className="assistant-site" id="top">
      <header className="site-header site-width">
        <a className="site-brand" href="#top">
          <RevvedUpKidsLogo className="site-logo" decorative priority />
          <span>Revved Up Kids</span>
        </a>
        <nav className="site-nav" aria-label="Page navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#integration">Install the widget</a>
          <a className="site-external" href={site}>Official website <ArrowIcon size={15} /></a>
        </nav>
      </header>

      <main>
        <section className="assistant-hero site-width" aria-labelledby="page-title">
          <div className="assistant-intro">
            <h1 id="page-title">Ask <span>Revved Up Kids.</span></h1>
            <p>
              A website assistant for finding safety classes, public events, and
              training for schools and groups. Try the chatbot here or add it to
              the Revved Up Kids website.
            </p>
            <div className="hero-actions">
              <a className="site-button site-button-primary" href="/embed">
                Try the chatbot <ArrowIcon size={17} />
              </a>
              <a className="site-button site-button-secondary" href="#integration">
                WordPress setup
              </a>
            </div>
          </div>

          <figure className="example-chat">
            <figcaption>
              <ChatIcon size={20} /> Example conversation
            </figcaption>
            <div className="example-messages">
              <p className="example-question">What ages is Safety Sense for?</p>
              <div className="example-answer">
                <p>Safety Sense is designed for children ages 6–11. Workshops run from 45 minutes to two hours, depending on the format.</p>
                <a href={site + "/programs/children/"}>
                  View the official children’s program page <ArrowIcon size={15} />
                </a>
              </div>
            </div>
          </figure>
        </section>

        <section className="assistant-topics" id="how-it-works" aria-labelledby="topics-title">
          <div className="site-width">
            <div className="section-intro">
              <h2 id="topics-title">What the chatbot can answer</h2>
              <p>
                Visitors can ask questions and follow-ups in English or Spanish.
                Gemini File Search uses an index of public Revved Up Kids pages.
                The chatbot links to its sources and points visitors to the organization
                when it can’t confirm an answer.
              </p>
            </div>
            <div className="topic-grid">
              {topics.map(({ title, question, link, path }) => (
                <article className="topic-card" key={path}>
                  <h3>{title}</h3>
                  <p>“{question}”</p>
                  <a href={site + path}>{link} <ArrowIcon size={16} /></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="integration-guide site-width" id="integration" aria-labelledby="integration-title">
          <div className="section-intro">
            <h2 id="integration-title">Install on the Revved Up Kids website</h2>
            <p>
              A WordPress administrator can add the chatbot to every page by
              placing one script in the shared footer. The <strong>Ask Revved Up Kids</strong>
              {" "}launcher will appear in the lower-left corner. The site only needs the snippet.
            </p>
          </div>

          <div className="integration-grid">
            <ol className="install-steps">
              <li>
                <h3>Sign in to WordPress</h3>
                <p>
                  Use your usual Revved Up Kids WordPress dashboard address.
                  Sign in with an account that can manage plugins and edit the shared footer.
                </p>
              </li>
              <li>
                <h3>Install or open WPCode</h3>
                <p>
                  If <strong>Code Snippets</strong> already appears in the sidebar, continue to
                  the next step. Otherwise, go to <strong>Plugins → Add New Plugin</strong>,
                  search for <strong>WPCode</strong>, and select <strong>Install Now</strong>,
                  then <strong>Activate</strong>.
                </p>
              </li>
              <li>
                <h3>Open the site-wide footer</h3>
                <p>
                  In the WordPress sidebar, choose <strong>Code Snippets → Header &amp; Footer</strong>.
                  Scroll to the <strong>Footer</strong> field.
                </p>
              </li>
              <li>
                <h3>Paste the widget code and save</h3>
                <p>
                  Use <strong>Copy widget code</strong> to copy the entire script. Add it once on a
                  new line in the <strong>Footer</strong> field, leaving any existing code in place.
                  Select <strong>Save Changes</strong>.
                </p>
              </li>
              <li>
                <h3>Check the published site</h3>
                <p>
                  Open the home page and a program page in a private window. Look for
                  the launcher at the lower left. Open it, ask “What ages is Safety
                  Sense for?”, and confirm the answer links to an official source.
                  Check the launcher on a phone, too.
                </p>
              </li>
            </ol>

            <aside className="integration-sidebar" aria-label="Widget code and installation references">
              <div className="install-card">
                <h3>WordPress footer code</h3>
                <p>Paste this exact snippet into the shared <strong>Footer</strong> field.</p>
                <WidgetInstallSnippet snippet={widgetSnippet} />
                <div className="install-references">
                  <a href={wpCodePlugin}>WPCode plugin <ArrowIcon size={15} /></a>
                  <a href={wpCodeDocs}>WPCode footer instructions <ArrowIcon size={15} /></a>
                </div>
              </div>
              <div className="install-card install-alternative">
                <h3>Already have a global footer code field?</h3>
                <p>
                  Use the same snippet in your existing site-wide footer or
                  footer scripts field. For a custom template, add it to the
                  shared layout just before <code>&lt;/body&gt;</code>.
                </p>
              </div>
            </aside>
          </div>
        </section>

        <section className="support-guide" aria-labelledby="support-title">
          <div className="site-width support-layout">
            <div className="section-intro">
              <h2 id="support-title">Troubleshoot or remove the widget</h2>
              <p>Use these checks if the launcher or chat behaves differently on the published site.</p>
            </div>
            <div className="support-questions">
              <details>
                <summary>I can’t find Plugins or Header &amp; Footer.</summary>
                <p>
                  Ask the WordPress administrator to check your permissions
                  and confirm that WPCode is active. If the site already has
                  a shared footer code field, the administrator can use it
                  to install the snippet.
                </p>
              </details>
              <details>
                <summary>The launcher is missing or only appears on one page.</summary>
                <p>
                  Make sure the script is saved in the global <strong>Footer</strong>,
                  then clear any WordPress, hosting, or CDN cache. Reopen the
                  page in a private window. To confirm the browser received the
                  snippet, use <strong>View Page Source</strong> and search for
                  <code> widget-loader.js</code>.
                </p>
              </details>
              <details>
                <summary>The launcher appears, but the chat doesn’t load.</summary>
                <p>
                  Try the <a href="/embed">standalone chat</a> to check that it opens.
                  Then confirm you’re testing on revvedupkids.org. If the site
                  has a content security policy, ask the site administrator to
                  check that it permits scripts and frames from <code>{widgetUrl.origin}</code>.
                </p>
              </details>
              <details>
                <summary>How do I remove the widget?</summary>
                <p>
                  Return to the site-wide footer and delete the Revved Up Kids
                  widget script. Save your changes and clear the site cache.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer site-width">
        <span>Chat prototype by LearnAI</span>
        <a href={site + "/privacy-policy-2/"}>Revved Up Kids privacy policy</a>
      </footer>
      <ChatWidget position="bottom-left" promptEnabled={false} />
    </div>
  );
}
