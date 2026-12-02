import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface ActiveLoanSearchProps {
  onSearchChange: (search: string) => void;
}

function ActiveLoanSearch({
  onSearchChange,
}: ActiveLoanSearchProps) {
  const [search, setSearch] = useState("");
  const onSearchChangeRef = useRef(onSearchChange);

  useEffect(() => {
    onSearchChangeRef.current = onSearchChange;
  }, [onSearchChange]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchChangeRef.current(search.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="mb-5 rounded-lg border border-border bg-card p-4">
      <div className="relative w-full">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by Loan ID, Application ID, Lender ID, Date, Amount or Interest..."
          className="pl-9"
        />
      </div>
    </div>
  );
}

export { ActiveLoanSearch };