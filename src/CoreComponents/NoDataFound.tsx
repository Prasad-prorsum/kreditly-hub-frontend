
import { FileSearch } from "lucide-react";

interface NoDataFoundProps {
  title?: string;
  description?: string;
}

export function NoDataFound({
  title = "No data found",
  description = "There is no data available to display.",
}: NoDataFoundProps) {
  return (
    <div className="flex min-h-[300px] w-full flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
        <FileSearch className="h-6 w-6 text-muted-foreground" />
      </div>

      <h3 className="text-base font-semibold text-foreground">
        {title}
      </h3>

      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

