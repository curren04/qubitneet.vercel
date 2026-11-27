import { useLocation, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { popTabPath } from "@/lib/tabStacks";

export function NotFound({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const goBack = () => {
    const previous = popTabPath(location.pathname);
    navigate({ to: previous || "/" });
  };

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-24 text-center">
      <p className="text-6xl font-semibold tracking-tight">404</p>
      <p className="text-muted-foreground">{children ?? "The page you are looking for does not exist."}</p>
      <div className="flex gap-2">
        <Button variant="outline" onClick={goBack}>
          Go back
        </Button>
        <Button type="button" onClick={() => navigate({ to: "/" })}>
          Start over
        </Button>
      </div>
    </div>
  );
}
