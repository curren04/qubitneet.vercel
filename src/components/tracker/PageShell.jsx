import { useLocation, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Printer } from "lucide-react";
import { popTabPath } from "@/lib/tabStacks";
 

export default function PageShell({ title, icon: Icon, children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const goBack = () => {
    const previous = popTabPath(location.pathname);
    navigate({ to: previous || "/" });
  };

  return (
    <div className="page-shell thin-scroll h-dvh overflow-y-auto bg-background text-foreground">
      <header className="safe-top sticky top-0 z-20 flex items-center gap-1 border-b border-border bg-background/95 px-2 py-1.5 backdrop-blur">
        <button type="button" onClick={goBack} aria-label="Back" className="no-print inline-flex min-h-[44px] min-w-[44px] select-none items-center justify-center rounded-md hover:bg-accent">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="flex-1 text-[17px] font-bold tracking-tight">
          {Icon && <Icon className="mr-1 inline h-4 w-4 text-[#d9b661]" />} {title}
        </h1>
        <button type="button" onClick={() => window.print()} aria-label="Print page" className="no-print inline-flex min-h-[44px] min-w-[44px] select-none items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">
          <Printer className="h-4 w-4" />
        </button>
      </header>
      <main className="safe-bottom mx-auto max-w-[900px] px-3 pb-24 pt-3 md:px-4">{children}</main>
    </div>
  );
}

