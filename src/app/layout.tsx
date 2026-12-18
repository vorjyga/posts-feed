import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { Shell } from "../components/shell";
import { themeCookie } from "../lib/theme";
import "@fontsource-variable/inter/index.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Postmark — Latest posts", template: "%s — Postmark" },
  description:
    "Browse illustrated posts, save your favorites and join the discussion.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const dark = (await cookies()).get(themeCookie)?.value === "dark";

  return (
    <html lang="en" className={dark ? "dark" : undefined}>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
