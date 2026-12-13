import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import MarketingFeatureBento, {
  MARKETING_BENTO_SAMPLE,
} from "@/components/ui/marketing-feature-bento";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <>
    <MarketingFeatureBento {...MARKETING_BENTO_SAMPLE} />
    <Analytics />
  </>,
);
