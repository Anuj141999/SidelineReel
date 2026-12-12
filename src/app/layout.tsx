import type { Metadata } from "next";
import "./globals.css";
import { SidelineReelProvider } from "@/context/SidelineReelContext";
import { AppShell } from "@/components/AppShell";
import { ToastProvider } from "@/components/ToastProvider";

export const metadata: Metadata = {
  title: "SidelineReel – Smart Highlight Review",
  description:
    "Coach-facing youth sports highlight verification and parent recap platform for Dehradun United U14.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#f4f7fb] text-slate-900">
        <ToastProvider>
          <SidelineReelProvider>
            <AppShell>{children}</AppShell>
          </SidelineReelProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
