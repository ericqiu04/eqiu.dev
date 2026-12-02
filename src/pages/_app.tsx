import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { ThemeProvider } from "@/context/ThemeContext";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-sans",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-mono",
});

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider>
      <div className={`${plexSans.variable} ${plexMono.variable} font-sans`}>
        <Head>
          {/* Primary Meta Tags */}
          <title>Eric Qiu — Software Engineer & Computer Engineering Student</title>
          <meta
            name="title"
            content="Eric Qiu — Software Engineer & Computer Engineering Student"
          />
          <meta
            name="description"
            content="Eric Qiu is a Computer Engineering student at the University of Waterloo, specializing in full-stack engineering and mobile development. Experienced in React, Node.js, TypeScript, and modern web technologies."
          />
          <meta
            name="keywords"
            content="Eric Qiu, Software Engineer, Computer Engineering, University of Waterloo, Full Stack Developer, Mobile Development, React, Node.js, TypeScript, JavaScript, Web Development, Portfolio"
          />
          <meta name="author" content="Eric Qiu" />
          <meta name="robots" content="index, follow" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="theme-color" content="#0b0d14" />
          <link rel="canonical" href="https://eqiu.dev/" />

          {/* Open Graph / Facebook */}
          <meta property="og:type" content="website" />
          <meta property="og:url" content="https://eqiu.dev/" />
          <meta property="og:title" content="Eric Qiu — Software Engineer & Computer Engineering Student" />
          <meta
            property="og:description"
            content="Computer Engineering student at University of Waterloo. Passionate about full-stack engineering and mobile development."
          />
          <meta property="og:image" content="https://eqiu.dev/og-image.png" />
          <meta property="og:image:alt" content="Eric Qiu - Software Engineer Portfolio" />
          <meta property="og:image:width" content="1200" />
          <meta property="og:image:height" content="630" />
          <meta property="og:site_name" content="Eric Qiu Portfolio" />
          <meta property="og:locale" content="en_US" />

          {/* Twitter */}
          <meta property="twitter:card" content="summary_large_image" />
          <meta property="twitter:url" content="https://eqiu.dev/" />
          <meta property="twitter:title" content="Eric Qiu — Software Engineer & Computer Engineering Student" />
          <meta
            property="twitter:description"
            content="Computer Engineering student at University of Waterloo. Passionate about full-stack engineering and mobile development."
          />
          <meta property="twitter:image" content="https://eqiu.dev/og-image.png" />
          <meta property="twitter:image:alt" content="Eric Qiu - Software Engineer Portfolio" />
          <meta name="twitter:creator" content="@ericqventures" />

          {/* Favicons and Icons */}
          <link rel="icon" href="/favicon.ico" />
          <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
          <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
          <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
          <link rel="manifest" href="/site.webmanifest" />

          {/* Structured Data - JSON-LD */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Person",
                "name": "Eric Qiu",
                "jobTitle": "Software Engineer",
                "description": "Computer Engineering student at the University of Waterloo, specializing in full-stack engineering and mobile development",
                "url": "https://eqiu.dev",
                "image": "https://eqiu.dev/og-image.png",
                "sameAs": [
                  "https://github.com/ericqventures",
                  "https://linkedin.com/in/ericqventures",
                  "https://twitter.com/ericqventures"
                ],
                "alumniOf": {
                  "@type": "Organization",
                  "name": "University of Waterloo",
                  "url": "https://uwaterloo.ca"
                },
                "knowsAbout": [
                  "Software Engineering",
                  "Full Stack Development",
                  "Mobile Development",
                  "React",
                  "Node.js",
                  "TypeScript",
                  "JavaScript",
                  "Computer Engineering"
                ],
                "email": "ericqventures@gmail.com",
                "address": {
                  "@type": "PostalAddress",
                  "addressLocality": "Waterloo",
                  "addressRegion": "Ontario",
                  "addressCountry": "CA"
                }
              })
            }}
          />

          {/* Preconnect to external domains */}
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

          {/* DNS Prefetch */}
          <link rel="dns-prefetch" href="//fonts.googleapis.com" />
          <link rel="dns-prefetch" href="//fonts.gstatic.com" />
        </Head>
        <Component {...pageProps} />
      </div>
    </ThemeProvider>
  );
}
