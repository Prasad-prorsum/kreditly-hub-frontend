import { useEffect, useState } from "react";
import { DataTable, Loading, Pill } from "@/CoreComponents/primitives";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { Support } from "@/AxiosService/Apiservice";
import { toast } from "sonner";
import { useSession } from "@/Store/session";
import { useNavigate } from "react-router-dom";

import { formatDate } from "@/CoreComponents/dateUtils";

interface TicketsProps {
  refresh?: number;
  onTicketClick?: (ticketId: string) => void;
}

export function Tickets({
  refresh,
  onTicketClick,
}: TicketsProps) {
  const navigate = useNavigate();

  const { session, userId: currentUserId } = useSession();

  const userId =
    currentUserId || session?.userId || "KRT-1";

  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userId) {
      getTickets(userId);
    }
  }, [userId, refresh]);

  const getTickets = async (id: string) => {
    try {
      setLoading(true);

      const response = await Support.getTickets(id);

      console.log("Tickets response ====>", response);

      if (response.status === true) {
        setTickets(response.data);
      } else {
        toast.error(response.message);
        setTickets([]);
      }
    } catch (error: any) {
      console.log("Get tickets error ====>", error);

      toast.error(
        error.message || "Failed to get tickets"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTicketClick = (ticketId: string) => {
    if (onTicketClick) {
      onTicketClick(ticketId);
    } else {
      navigate(`/app/support/tickets/${ticketId}`);
    }
  };

  if (loading) {
    return <Loading rows={4} />;
  }

  const getStatusTone = (
    status
  ) => {
    switch (status) {
      case "Open":
        return "success";
 
      case "in_progress":
        return "warning";
 
      case "Closed":
        return "danger";
 
      default:
        return "info";
    }
  };

  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-foreground">
        Your tickets
      </h2>

      <DataTable head={["Ticket", "Subject", "Updated", "Status", "Action"]}>
        {tickets.map((t) => (
          <tr key={t.id}>
            <td className="px-4 py-3 font-medium text-foreground">{t.id}</td>

            <td className="px-4 py-3 text-muted-foreground">{t.subject}</td>

            <td className="px-4 py-3 text-muted-foreground">
              {formatDate(t.updated)}
            </td>
            
            <td className="px-4 py-3">
              <Pill tone={getStatusTone(t.status)}>{t.status}</Pill>
            </td>

            <td className="px-4 py-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleTicketClick(t.id)}
              >
                <FileText className="h-4 w-4" />
                View
              </Button>
            </td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}