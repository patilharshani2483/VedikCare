import { StrictMode } from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { StaticRouter } from 'react-router';
import { App } from './App';
import { HeadCollector, headTags, type HeadData } from './lib/seo';

/** Renders a route to static HTML (waiting for lazy routes) and returns its head tags. */
export async function render(url: string): Promise<{ html: string; head: string }> {
  const collector: { head?: HeadData } = {};
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <HeadCollector.Provider value={collector}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </HeadCollector.Provider>
    </StrictMode>,
    // Never outline Suspense boundaries: the page must arrive complete, not as a fallback swapped in later (layout shift).
    { progressiveChunkSize: Number.POSITIVE_INFINITY },
  );
  const chunks: Buffer[] = [];
  for await (const c of prelude) chunks.push(Buffer.from(c));
  return { html: Buffer.concat(chunks).toString('utf8'), head: collector.head ? headTags(collector.head) : '' };
}
