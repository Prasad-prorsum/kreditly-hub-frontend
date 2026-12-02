// components/support/raise-ticket.tsx
import { useState } from "react";
import { Card } from "@/CoreComponents/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Support } from "@/AxiosService/Apiservice";
import { toast } from "sonner";
import { useSession } from "@/Store/session";


interface RaiseTicketProps {
  onTicketCreated?: () => void;
}
export function RaiseTicket({
  onTicketCreated,
}: RaiseTicketProps) {
    const { session, userId: currentUserId } = useSession();
  const userId = currentUserId || session?.userId || "KRT-1";

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!subject.trim() || !message.trim()) return;

    try {
      setLoading(true);

      const data = {
        subject: subject.trim(),
       description: message.trim(),
      };

      console.log(data)
      const response = await Support.raiseTicket(data,userId);

      console.log("Raise ticket response ====>", response);

      if (response.status === true) {
        setSent(true);
        toast.success(response.message || "Ticket created successfully");
onTicketCreated?.();            } else {
        toast.error(response.message || "Failed to create ticket");
      }
    } catch (error: any) {
      console.log("Raise ticket error ====>", error);
      toast.error(error.message || "Failed to create ticket");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <p className="text-sm font-semibold text-foreground">
        Raise a ticket
      </p>

      {sent ? (
        <div className="mt-4 rounded-xl border border-success/20 bg-success-soft p-4">
          <p className="text-sm font-semibold text-success">
            Ticket created
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Our team will reply on the registered email and here in Support.
          </p>

          <Button
            size="sm"
            variant="outline"
            className="mt-4"
            onClick={() => {
              setSent(false);
              setSubject("");
              setMessage("");
            }}
          >
            Raise another
          </Button>
        </div>
      ) : (
        <form
          className="mt-4 space-y-4"
          onSubmit={handleSubmit}
        >
          <div>
            <Label htmlFor="subject">Subject</Label>

            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Bank verification failed"
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="message">Describe the issue</Label>

            <Textarea
              id="message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share references such as loan or application IDs."
              className="mt-1.5"
            />
          </div>

          <Button
            type="submit"
            disabled={
              loading ||
              !subject.trim() ||
              !message.trim()
            }
          >
            {loading ? "Submitting..." : "Submit ticket"}
          </Button>
        </form>
      )}
    </Card>
  );
}