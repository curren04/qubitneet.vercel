import { ErrorComponent, Link, rootRouteId, useLocation, useMatch, useNavigate, useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { popTabPath } from "@/lib/tabStacks";

export function DefaultCatchBoundary({ error }) {
  const router = useRouter();
  const location = useLocation();
  const navigate = useNavigate();
  const isRoot = useMatch({ strict: false, select: (state) => state.id === rootRouteId });

  const goBack = () => {
    const previous = popTabPath(location.pathname);
    navigate({ to: previous || "/" });
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 py-24">
      <ErrorComponent error={error} />
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => router.invalidate()}>
          Try again
        </Button>
        {isRoot ? (
          <Button asChild><Link to="/">Home</Link></Button>
        ) : (
          <Button variant="outline" onClick={goBack}>Go back</Button>
        )}
      </div>
    </div>
  );
}
