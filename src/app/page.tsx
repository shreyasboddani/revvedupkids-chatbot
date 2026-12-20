import { LearnAILogo, RevvedUpKidsLogo } from "@/components/branding/BrandLogos";
import { ArrowIcon, ShieldIcon } from "@/components/chatbot/Icons";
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
    <div className="demo-page" id="top">
      <header className="demo-header">
        <a className="demo-brand" href="#top" aria-label="Revved Up Kids assistant home">
          <RevvedUpKidsLogo className="demo-logo" decorative priority />
          <span className="demo-brand-name">Revved Up Kids</span>
          <span className="brand-product-name">Information Assistant</span>
        </a>
        <nav aria-label="Page navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#integration">Integration</a>
          <a className="header-contact" href={site + "/contact/"} aria-label="Contact Revved Up Kids">
            Contact Revved Up Kids <ArrowIcon size={16} />
          </a>
        </nav>
      </header>

      <main>
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-text">
            <p className="eyebrow eyebrow-credit">
              <LearnAILogo className="eyebrow-credit-logo" decorative />
              Technology prototype by LearnAI
            </p>
            <h1 id="page-title">A clearer path to <span>safety information.</span></h1>
            <p className="hero-lede">
              The Revved Up Kids assistant helps families and organizations find
              safety classes, public events, and group training, with links to the
              official pages behind its answers.
            </p>
            <div className="hero-actions">
              <a className="primary-action" href="#assistant-preview">
                Explore the assistant <ArrowIcon />
              </a>
              <a className="secondary-action" href="#how-it-works">See how it works</a>
            </div>
            <div className="trust-line">
              <ShieldIcon />
              <span>Answers draw on public information from Revved Up Kids.</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
            <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
            <article className="hero-card" aria-labelledby="hero-card-title">
              <div className="hero-card-top">
                <span className="hero-card-brand">
                  <RevvedUpKidsLogo className="hero-card-logo" decorative />
                  Revved Up Kids
                </span>
                <span className="hero-status"><i aria-hidden="true" /> English &amp; Spanish</span>
              </div>
              <p className="hero-card-kicker">Example question</p>
              <h2 id="hero-card-title">Who is Safety Sense for?</h2>
              <p>
                Safety Sense is designed for children ages 6–11. Workshops run
                from 45 minutes to two hours, depending on the format.
              </p>
              <div className="hero-card-tags" aria-label="More topics">
                <span>Programs</span>
                <span>Online safety</span>
                <span>Workshops</span>
                <span>Events</span>
              </div>
            </article>
            <a className="source-proof-card" href={site + "/programs/children/"}>
              <ShieldIcon size={20} />
              <span><strong>Official source</strong><small>Training for Children <ArrowIcon size={10} /></small></span>
            </a>
          </div>
        </section>

        <section className="context-section" id="assistant-preview" aria-labelledby="topics-title">
          <div className="section-heading">
            <p className="eyebrow"><span /> Live demonstration</p>
            <h2 id="topics-title">What can visitors ask?</h2>
            <p>
              Open the assistant in the lower-left corner and try a question about
              a program, an event, or hosting training.{" "}
              <a className="content-link" href="/embed">Open the full chat</a>.
            </p>
          </div>
          <div className="service-grid">
            {topics.map(({ title, question, link, path }) => (
              <article className="service-card" key={path}>
                <h3>{title}</h3>
                <p>“{question}”</p>
                <a className="service-link" href={site + path}>{link} <ArrowIcon size={17} /></a>
              </article>
            ))}
          </div>
        </section>

        <section className="grounding-section" id="how-it-works" aria-labelledby="grounding-title">
          <div className="grounding-copy">
            <p className="eyebrow light"><span /> How it works</p>
            <h2 id="grounding-title">From a question to an official source.</h2>
            <p>
              Gemini File Search retrieves information from an index of public
              Revved Up Kids pages. Visitors can open the cited pages directly
              to read the full program details or check the current calendar.
            </p>
          </div>
          <ol className="grounding-steps" role="list">
            <li><span aria-hidden="true">1</span><div><strong>Ask in English or Spanish</strong><p>Ask a question and follow up in the same conversation.</p></div></li>
            <li><span aria-hidden="true">2</span><div><strong>Find the relevant pages</strong><p>The assistant searches the Revved Up Kids website index.</p></div></li>
            <li><span aria-hidden="true">3</span><div><strong>Check the answer</strong><p>Open the source links or contact the team if the assistant can’t confirm a detail.</p></div></li>
          </ol>
        </section>

        <section className="integration-section" id="integration" aria-labelledby="integration-title">
          <div className="integration-copy">
            <p className="eyebrow"><span /> WordPress installation</p>
            <h2 id="integration-title">Install the widget on the Revved Up Kids website.</h2>
            <p className="integration-intro">
              A WordPress administrator can add one script to the shared footer
              to show <strong>Ask Revved Up Kids</strong> in the lower-left corner
              of every page.
            </p>
            <ol className="integration-steps" role="list">
              <li>
                <span aria-hidden="true">1</span>
                <div>
                  <h3>Sign in to WordPress</h3>
                  <p>
                    Use your usual Revved Up Kids WordPress dashboard address.
                    Sign in with an account that can manage plugins and edit the shared footer.
                  </p>
                </div>
              </li>
              <li>
                <span aria-hidden="true">2</span>
                <div>
                  <h3>Install or open WPCode</h3>
                  <p>
                    If <strong>Code Snippets</strong> already appears in the sidebar, continue to
                    the next step. Otherwise, go to <strong>Plugins → Add New Plugin</strong>,
                    search for <strong>WPCode</strong>, and select <strong>Install Now</strong>,
                    then <strong>Activate</strong>.
                  </p>
                </div>
              </li>
              <li>
                <span aria-hidden="true">3</span>
                <div>
                  <h3>Open the site-wide footer</h3>
                  <p>
                    In the WordPress sidebar, choose <strong>Code Snippets → Header &amp; Footer</strong>.
                    Scroll to the <strong>Footer</strong> field.
                  </p>
                </div>
              </li>
              <li>
                <span aria-hidden="true">4</span>
                <div>
                  <h3>Paste the widget code and save</h3>
                  <p>
                    Use <strong>Copy widget code</strong> to copy the entire script. Add it once on a
                    new line in the <strong>Footer</strong> field, leaving any existing code in place.
                    Select <strong>Save Changes</strong>.
                  </p>
                </div>
              </li>
              <li>
                <span aria-hidden="true">5</span>
                <div>
                  <h3>Check the published site</h3>
                  <p>
                    Open the home page and a program page in a private window. Look for
                    the launcher at the lower left. Open it, ask “What ages is Safety
                    Sense for?”, and confirm the answer links to an official source.
                    Check the launcher on a phone, too.
                  </p>
                </div>
              </li>
            </ol>
          </div>

          <aside className="integration-side" aria-label="Widget code and installation references">
            <div className="integration-code-card">
              <h3 className="integration-card-label">Copy this script tag</h3>
              <WidgetInstallSnippet snippet={widgetSnippet} />
              <p className="integration-code-note">Paste the script once into the site-wide <strong>Footer</strong> field.</p>
              <div className="integration-resource-links">
                <a href={wpCodePlugin}>WPCode plugin <ArrowIcon size={15} /></a>
                <a href={wpCodeDocs}>WPCode footer instructions <ArrowIcon size={15} /></a>
              </div>
            </div>
            <div className="integration-other">
              <h3>Already have a global footer code field?</h3>
              <p>
                Use the same snippet in your existing site-wide footer or
                footer scripts field. For a custom template, add it to the
                shared layout just before <code>&lt;/body&gt;</code>.
              </p>
            </div>
          </aside>
        </section>

        <section className="support-guide" aria-labelledby="support-title">
          <div className="support-layout">
            <div className="support-intro">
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

      <footer className="demo-footer">
        <div className="footer-brand">
          <RevvedUpKidsLogo className="footer-logo" decorative />
          <span>Revved Up Kids Information Assistant</span>
        </div>
        <div className="footer-meta">
          <div className="learnai-credit">
            <LearnAILogo className="learnai-credit-logo" decorative />
            <span>Chat prototype by LearnAI</span>
          </div>
          <a href={site + "/privacy-policy-2/"}>Revved Up Kids privacy policy</a>
        </div>
      </footer>
      <ChatWidget position="bottom-left" promptEnabled={false} />
    </div>
  );
}
