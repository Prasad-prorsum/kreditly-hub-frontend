// pages/SupportPage.tsx
import { useEffect, useState } from "react";
import { PageHeader } from "@/CoreComponents/primitives";
import { Tickets } from "./Tickets";
import { RaiseTicket } from "./RaiseTicket";
import { SupportHelp } from "./SupportHelp";

function SupportPage() {
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    document.title = "Support — Kreditly";
  }, []);

  const handleTicketCreated = () => {
    setRefresh((prev) => prev + 1);
  };

  return (
    <div>
      <PageHeader
        title="Support"
        subtitle="We respond to platform tickets within one business day."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <RaiseTicket
            onTicketCreated={handleTicketCreated}
          />

          <Tickets refresh={refresh} />
        </div>

        <div className="space-y-4">
          <SupportHelp />
        </div>
      </div>
    </div>
  );
}

export default SupportPage;