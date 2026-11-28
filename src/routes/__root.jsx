import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import appCss from "@/index.css?url";
import brandCss from "@/brand.css?url";
import { AuthProvider } from "@/lib/supabaseAuth";

export const Route = createRootRoute({
  // Per-page <title>/meta come from each route's head(); this is the shared base.
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "NEET Pulse" },
      { name: "description", content: "NEET Pulse helps NEET aspirants plan study sessions, track progress, and manage exam preparation." },
      { name: "theme-color", content: "#000000" },
      { property: "og:title", content: "NEET Pulse — Your preparation, in rhythm" },
      { property: "og:description", content: "A focused NEET preparation workspace for syllabus progress, study plans and exam scores." },
      { property: "og:url", content: "https://qubitneet.vercel.app/" },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "stylesheet", href: brandCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "icon", type: "image/svg+xml", href: "/brandmark.svg" },
      { rel: "canonical", href: "https://qubitneet.vercel.app/" },
    ],
  }),
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  shellComponent: RootDocument,
  component: RootComponent,
});

function RootComponent() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <AuthProvider>
        <Outlet />
        <Toaster />
        <Analytics />
        <SpeedInsights />
      </AuthProvider>
    </ThemeProvider>
  );
}

// The document. There is no index.html: the server renders <html> from here.
function RootDocument({ children }) {
  return (
    <html lang="en">
      <head>
        <script>{`(()=>{const h=location.hostname.toLowerCase();const legacy=h==="neet-pulse-nine.vercel.app"||h==="neet-pulse-sujay-5554.vercel.app";if(legacy)location.replace("https://qubitneet.vercel.app"+location.pathname+location.search+location.hash)})()`}</script>
        <HeadContent />
      </head>
      {/* data-react-root: the builder's preview bridge looks for #root and falls back to this. */}
      <body data-react-root="true">
        {children}
        <Scripts />
      </body>
    </html>
  );
}
