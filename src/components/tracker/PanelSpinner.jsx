import { Loader2 } from "lucide-react";

export default function PanelSpinner() {
  return (
    <div className="flex items-center justify-center py-6" role="status" aria-label="Loading">
      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
    </div>
  );
}