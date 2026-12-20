"use client";

import { useState } from "react";

export function WidgetInstallSnippet({ snippet }: { snippet: string }) {
  const [feedback, setFeedback] = useState("");

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(snippet);
      setFeedback("Copied to clipboard.");
    } catch {
      setFeedback("Select the entire snippet above and copy it manually.");
    }
  }

  return (
    <div className="install-snippet">
      <pre aria-label="Revved Up Kids widget script"><code>{snippet}</code></pre>
      <div className="install-snippet-actions">
        <button type="button" className="site-button site-button-primary" onClick={copySnippet}>
          Copy widget code
        </button>
        <span role="status">{feedback}</span>
      </div>
    </div>
  );
}
