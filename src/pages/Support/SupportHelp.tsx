// components/support/support-help.tsx
import { useQuery } from "@tanstack/react-query";
import { LifeBuoy, Mail, Phone } from "lucide-react";
import {  api, qk } from "@/AxiosService/api"; 
import { Card, Loading } from "@/CoreComponents/primitives";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function SupportHelp() {
  const { data: faqs } = useQuery({ queryKey: qk.faqs, queryFn: api.getFaqs });

  if (!faqs) return <Loading rows={4} />;

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center gap-2">
          <LifeBuoy className="h-4 w-4 text-primary" />
          <p className="text-sm font-semibold text-foreground">Contact</p>
        </div>
        <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-muted-foreground" /> support@kreditly.example
          </li>
          <li className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-muted-foreground" /> 1800 000 4242
          </li>
        </ul>
        <p className="mt-4 text-xs text-muted-foreground">
          Mon–Sat, 9:00–19:00 IST. Loan agreement and repayment escalations are prioritised.
        </p>
      </Card>

      <Card>
        <p className="text-sm font-semibold text-foreground">FAQs</p>
        <Accordion type="single" collapsible className="mt-2">
          {faqs.map((f, i) => (
            <AccordionItem key={f.q} value={`i${i}`}>
              <AccordionTrigger className="text-left text-sm">{f.q}</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Card>
    </div>
  );
}