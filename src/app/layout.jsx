import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata = {
  title: "Discipline Tracker",
  description:
    "Track daily tasks, build discipline, and prepare for board exams.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
