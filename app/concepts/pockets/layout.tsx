import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Можно — Счета и кармашки (А / Б / В)",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Можно",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function PocketsLayout({ children }: { children: ReactNode }) {
  return children;
}
