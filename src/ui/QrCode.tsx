import { qrPath } from "@/domain/qrCode";
import { useTranslation } from "@/i18n/LanguageProvider";

interface QrCodeProps {
  readonly text: string;
}

export function QrCode({ text }: QrCodeProps) {
  const { t } = useTranslation();

  const code = qrPath(text);

  return code && <svg aria-label={t("QR code")} role="img" viewBox={`0 0 ${code.size} ${code.size}`} xmlns="http://www.w3.org/2000/svg">
    <path d={`M0 0h${code.size}v${code.size}H0z`} fill="#fff" />
    <path d={code.path} fill="#17191e" shapeRendering="crispEdges" />
  </svg>;
}
