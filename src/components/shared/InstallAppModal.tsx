import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, Download, ExternalLink, Smartphone } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import { toast } from 'sonner';

export const InstallAppModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const { canNativeInstall, isInstalled, promptInstall } = usePwaInstall();
  const [copied, setCopied] = useState(false);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://sahavia-campus.netlify.app';
  const mobileUrl = `${origin}/tms/mobile`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(mobileUrl).catch(() => {});
    setCopied(true);
    toast.success('Mobile app link copied');
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleInstallClick = async () => {
    const res = await promptInstall();
    if (res === 'accepted') {
      toast.success('Installing B.S. Academy app on your device');
      onClose();
    } else if (res === 'unavailable') {
      toast.info('Scan the QR code in Chrome on Android and tap Install / Add to Home screen.');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Install Demo App on Android"
      subtitle="Full-screen standalone app experience — no Play Store required"
      maxWidth="max-w-lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Close</Button>
          <a href={mobileUrl} target="_blank" rel="noreferrer">
            <Button variant="secondary">
              <ExternalLink className="h-3.5 w-3.5" /> Open App URL
            </Button>
          </a>
        </>
      }
    >
      <div className="space-y-5">
        {isInstalled && (
          <div className="rounded-[3px] border border-[#C4DDD0] bg-verdigris-50 px-4 py-2.5 text-[12.5px] text-verdigris font-medium">
            Already installed as a standalone app on this device.
          </div>
        )}

        {canNativeInstall && !isInstalled && (
          <Button size="lg" className="w-full" onClick={handleInstallClick}>
            <Download className="h-4 w-4" /> Install App Now (Android Prompt)
          </Button>
        )}

        {/* Scannable QR for Laptop -> Android Phone */}
        <div className="flex flex-col sm:flex-row items-center gap-5 rounded-[4px] border border-border bg-surface-muted/40 p-4">
          <div className="p-2.5 bg-white border border-border rounded-[3px] shrink-0">
            <QRCodeSVG value={mobileUrl} size={116} level="M" fgColor="#181817" />
          </div>
          <div className="space-y-2 text-center sm:text-left min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-copper-700">
              <Smartphone className="h-3.5 w-3.5" /> Scan with Android Camera
            </div>
            <p className="text-[12.5px] text-muted-foreground leading-relaxed">
              Point your phone camera at this QR code to open the standalone <strong>B.S. Academy TMS</strong> app and install it on your home screen.
            </p>
            <div className="flex items-center gap-1.5 pt-0.5 justify-center sm:justify-start">
              <code className="px-2 py-1 text-[11px] bg-white border border-border rounded-[2px] text-foreground truncate max-w-[190px]">
                {mobileUrl}
              </code>
              <button
                type="button"
                onClick={handleCopy}
                className="h-7 px-2 rounded-[2px] border border-border bg-white hover:bg-surface-muted text-foreground inline-flex items-center"
                aria-label="Copy mobile link"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-verdigris" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Simple 3-Step Install Instructions */}
        <div className="grid sm:grid-cols-2 gap-3 text-[12.5px]">
          <div className="rounded-[3px] border border-border p-3.5 space-y-1.5">
            <div className="font-semibold text-foreground">Android (Chrome)</div>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
              <li>Scan QR or open link in Chrome</li>
              <li>Tap <strong>Install app</strong> banner (or menu ⋮)</li>
              <li>Select <strong>Add to Home screen</strong></li>
            </ol>
          </div>
          <div className="rounded-[3px] border border-border p-3.5 space-y-1.5">
            <div className="font-semibold text-foreground">iPhone (Safari)</div>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
              <li>Open link in Safari</li>
              <li>Tap the <strong>Share</strong> icon</li>
              <li>Select <strong>Add to Home Screen</strong></li>
            </ol>
          </div>
        </div>

        {/* Honest technical note for DevOps */}
        <p className="text-[11.5px] text-muted-foreground leading-relaxed border-t border-border pt-3">
          <strong>Note for DevOps:</strong> This installs as a real standalone <strong>PWA</strong> (app icon, full-screen, offline shell cache) — no sideloaded/unsigned APK warnings. At Go-Live, this exact build wraps directly into a signed Android <code>.apk</code> / Play Store <code>.aab</code> via Capacitor or Trusted Web Activity (TWA).
        </p>
      </div>
    </Modal>
  );
};
