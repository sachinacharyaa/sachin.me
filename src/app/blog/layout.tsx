import { Spectral } from "next/font/google";

const spectral = Spectral({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  fallback: ["serif", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI"],
});

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className={spectral.className}>{children}</div>;
}
