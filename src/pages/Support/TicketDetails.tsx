// pages/TicketDetails.tsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  User,
  RefreshCw,
  MessageSquareText,
} from "lucide-react";
 
import { Card, Loading, PageHeader } from "@/CoreComponents/primitives";
import { Button } from "@/components/ui/button";
import { Support } from "@/AxiosService/Apiservice";
import { toast } from "sonner";
import { useSession } from "@/Store/session";
import { cn } from "@/Styles/utils";
import { NoDataFound } from "@/CoreComponents/NoDataFound";
import { formatDate } from "@/CoreComponents/dateUtils";
 
function TicketDetails() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const { session, userId: currentUserId } = useSession();
  const userId = currentUserId || session?.userId || "KRT-1";
 
  const [ticket, setTicket] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
 
  useEffect(() => {
    if (ticketId) {
      getTicketDetails(ticketId);
    }
  }, [ticketId]);
 
  const getTicketDetails = async (id: string) => {
    try {
      setIsLoading(true);
 
      const response = await Support.getTicketDetails(id,userId);
 
      console.log("Ticket details response ====>", response);
 
      if (response.status === true) {
        setTicket(response.data);
      } else {
        toast.error(response.message);
      }
    } catch (error: any) {
      console.log("Ticket details error ====>", error);
 
      toast.error(error.message || "Failed to get ticket details");
    } finally {
      setIsLoading(false);
    }
  };
  if (isLoading || !ticket) {
    return <Loading rows={6} />;
  }
 
  const statusColors: Record<string, string> = {
    open: "bg-blue-500/10 text-blue-600 border-blue-200",
    "in-progress": "bg-yellow-500/10 text-yellow-600 border-yellow-200",
    resolved: "bg-green-500/10 text-green-600 border-green-200",
    closed: "bg-gray-500/10 text-gray-600 border-gray-200",
  };
 
  const statusIcon: Record<string, React.ReactNode> = {
    open: <AlertCircle className="h-3.5 w-3.5" />,
    "in-progress": <Clock className="h-3.5 w-3.5" />,
    resolved: <CheckCircle className="h-3.5 w-3.5" />,
    closed: <CheckCircle className="h-3.5 w-3.5" />,
  };
 
  return (
    <div className="mx-auto max-w-6xl">
      {/* Back */}
      <Button
        variant="ghost"
        onClick={() => navigate("/app/support")}
        className="mb-4 -ml-2"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to support
      </Button>
 
      <PageHeader title={`${ticket.id}`} subtitle={''} />
 
      <div className="grid gap-5 lg:grid-cols-3">
        {/* LEFT — SUPPORT UPDATES */}
        <div className="space-y-5 lg:col-span-2">
          {/* Ticket Overview */}
          <Card>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <MessageSquareText className="h-5 w-5 text-primary" />
              </div>
 
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">
                  Support Updates
                </p>
 
                <p className="mt-1 text-sm text-muted-foreground">
                  Follow the latest updates from the Kreditly support team.
                </p>
              </div>
            </div>
 
            {/* Updates */}
            <div className="mt-6">
              {ticket.updates.map((update, index) => {
                const Icon = FileText;
 
                const isLast = index === ticket.updates.length - 1;
 
                return (
                  <div key={update.id} className="relative flex gap-4">
                    {/* Timeline line */}
                    {!isLast && (
                      <div className="absolute left-[15px] top-8 h-[calc(100%-8px)] w-px bg-border" />
                    )}
 
                    {/* Icon */}
                    <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-background">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
 
                    {/* Content */}
                    <div className={cn("min-w-0 flex-1", !isLast && "pb-7")}>
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm font-medium text-foreground">
                          {update.title}
                        </p>
 
                        <span className="text-xs text-muted-foreground">
                          {formatDate(update. Timestamp) }                
                        </span>
                      </div>
 
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        {update.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
 
          {/* Description */}
          {ticket.subject && (
                 <Card>
  <div className="flex items-center gap-2">
    <FileText className="h-4 w-4 text-primary" />
 
    <p className="text-sm font-semibold text-foreground">
      Request Details
    </p>
  </div>
 
  <div className="mt-4 rounded-lg bg-muted/40 p-4 space-y-5">
 
    {/* Subject */}
    <div>
      <p className="text-sm font-semibold text-foreground">
        Subject
      </p>
 
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        {ticket.subject || "No subject available."}
      </p>
    </div>
 
    {/* Description */}
    <div>
      <p className="text-sm font-semibold text-foreground">
        Description
      </p>
 
      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
        {ticket.description || "No description available."}
      </p>
    </div>
 
 
    {/* Response */}
<div>
  <p className="text-sm font-semibold text-foreground">
    Response
  </p>
 
  <div className="mt-4 space-y-4">
    {ticket.messages && ticket.messages.length > 0 ? (
      ticket.messages.map((message: any) => (
        <div key={message.id} className="relative flex gap-4">
          <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-background">
            <MessageSquareText className="h-4 w-4 text-primary" />
          </div>
 
          <div className="min-w-0 flex-1">
            <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
              {message.message}
            </p>
          </div>
        </div>
      ))
    ) : (
      <p className="text-sm leading-6 text-muted-foreground">
        Support team will soon review your request.
      </p>
    )}
  </div>
</div>
 
  </div>
</Card>
          )}
        </div>
 
        {/* RIGHT — TICKET DETAILS */}
        <div className="space-y-5">
          <Card>
            <p className="text-sm font-semibold text-foreground">
              Ticket Details
            </p>
 
            <div className="mt-4 space-y-4">
              {/* Status */}
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
 
                <span
                  className={cn(
                    "mt-1.5 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                    statusColors[ticket.status] ??
                      "bg-muted text-muted-foreground border-border",
                  )}
                >
                  {statusIcon[ticket.status]}
                  {ticket.status
                    .replace("-", " ")
                    .replace(/\b\w/g, (char: string) => char.toUpperCase())}
                </span>
              </div>
 
              {/* Priority */}
              {/* <div>
                <p className="text-xs text-muted-foreground">Priority</p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {ticket.priority}
                </p>
              </div>
 
       
              <div>
                <p className="text-xs text-muted-foreground">Category</p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {ticket.category}
                </p>
              </div> */}
 
              {/* Created */}
              <div>
                <p className="text-xs text-muted-foreground">Created</p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {formatDate(ticket.created) }                </p>
              </div>
 
              {/* Updated */}
              <div>
                <p className="text-xs text-muted-foreground">Last updated</p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {formatDate(ticket. Updated) }                </p>
              </div>
            </div>
          </Card>
 
          {/* Support Contact */}
          <Card>
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                <User className="h-4 w-4 text-muted-foreground" />
              </div>
 
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Need more help?
                </p>
 
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  If you need additional assistance, contact the Kreditly
                  support team.
                </p>
              </div>
            </div>
 
            <Button
              variant="outline"
              className="mt-4 w-full"
              onClick={() => navigate("/app/support")}
            >
              Back to Support
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
 
export default TicketDetails;