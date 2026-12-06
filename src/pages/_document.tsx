import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* Hide buildable content before first paint so the swarm can build it.
            Falls back to showing everything if the swarm never starts. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var d=document.documentElement;d.classList.add('swarm-pending');setTimeout(function(){if(!window.__swarm)d.classList.remove('swarm-pending')},4000)}catch(e){}})()",
          }}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
