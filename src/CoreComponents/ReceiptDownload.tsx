import { jsPDF } from "jspdf";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ReceiptField {
  label: string;
  value: string | number;
}

export interface ReceiptSection {
  title: string;
  fields: ReceiptField[];
}

interface ReceiptDownloadProps {
  title?: string;
  fileName?: string;
  sections: ReceiptSection[];
}

function ReceiptDownload({
  title = "Payment Receipt",
  fileName = "receipt",
  sections,
}: ReceiptDownloadProps) {
  const handleDownload = () => {
    const pdf = new jsPDF();

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    let y = 20;

    // --------------------------------------------------
    // PDF Safe Value
    // --------------------------------------------------

    const getPdfValue = (value: string | number) => {
      return String(value)
        .replace(/₹/g, "Rs. ")
        .replace(/−/g, "-");
    };

    // --------------------------------------------------
    // Header
    // --------------------------------------------------

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(20);
    pdf.text("KREDITLY", 20, y);

    y += 9;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.text(title, 20, y);

    y += 8;

    pdf.setDrawColor(200);
    pdf.line(20, y, pageWidth - 20, y);

    y += 12;

    // --------------------------------------------------
    // Sections
    // --------------------------------------------------

    sections.forEach((section) => {
      if (y > pageHeight - 50) {
        pdf.addPage();
        y = 20;
      }

      // Section title
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(12);
      pdf.text(section.title, 20, y);

      y += 8;

      // Section fields
      section.fields.forEach((field) => {
        if (y > pageHeight - 30) {
          pdf.addPage();
          y = 20;
        }

        // Label
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10);
        pdf.text(field.label, 25, y);

        // Value
        pdf.setFont("helvetica", "bold");

        const value = getPdfValue(field.value);

        // Split long values if necessary
        const valueLines = pdf.splitTextToSize(
          value,
          pageWidth - 105
        );

        pdf.text(valueLines, 100, y);

        y += Math.max(8, valueLines.length * 5);
      });

      // Section divider
      y += 3;

      pdf.setDrawColor(225);
      pdf.line(20, y, pageWidth - 20, y);

      y += 10;
    });

    // --------------------------------------------------
    // Footer
    // --------------------------------------------------

    if (y > pageHeight - 30) {
      pdf.addPage();
      y = 20;
    }

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);

    pdf.text(
      "This is a system-generated receipt.",
      20,
      y
    );

    y += 6;

    pdf.text(
      "Thank you for using Kreditly.",
      20,
      y
    );

    // --------------------------------------------------
    // Download
    // --------------------------------------------------

    pdf.save(`${fileName}.pdf`);
  };

  return (
    <Button
      variant="outline"
      onClick={handleDownload}
    >
      <Download className="mr-2 h-4 w-4" />
      Download Receipt
    </Button>
  );
}

export default ReceiptDownload;