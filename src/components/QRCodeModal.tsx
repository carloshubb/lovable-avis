import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { QRCodeSVG } from "qrcode.react";
import { Download, FileImage } from "lucide-react";
import { useRef } from "react";
import jsPDF from "jspdf";
import { useToast } from "@/hooks/use-toast";

interface QRCodeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string;
}

const QRCodeModal = ({ open, onOpenChange, url }: QRCodeModalProps) => {
  const qrRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const downloadAsImage = () => {
    const svg = qrRef.current?.querySelector("svg");
    if (!svg) return;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.download = "qr-code.png";
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
        toast({
          title: "Success",
          description: "QR code downloaded as PNG",
        });
      });
    };

    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  };

  const downloadAsPDF = () => {
    const svg = qrRef.current?.querySelector("svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = 80;
      const imgHeight = 80;
      const x = (pdfWidth - imgWidth) / 2;
      const y = (pdfHeight - imgHeight) / 2;

      pdf.addImage(imgData, "PNG", x, y, imgWidth, imgHeight);
      pdf.save("qr-code.pdf");
      
      toast({
        title: "Success",
        description: "QR code downloaded as PDF",
      });
    };

    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Public Page QR Code</DialogTitle>
          <DialogDescription>
            Scan this QR code to visit your public review page
          </DialogDescription>
        </DialogHeader>
        <div className="text-center mb-4">
          <p className="text-xs text-muted-foreground break-all px-4">{url}</p>
        </div>
        <div ref={qrRef} className="flex justify-center p-6 bg-white rounded-lg">
          <QRCodeSVG value={url} size={256} level="H" />
        </div>
        <div className="flex gap-2 justify-center">
          <Button onClick={downloadAsImage} variant="outline" className="flex-1">
            <FileImage className="h-4 w-4 mr-2" />
            Download PNG
          </Button>
          <Button onClick={downloadAsPDF} variant="outline" className="flex-1">
            <Download className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QRCodeModal;
