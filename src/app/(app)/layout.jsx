import { Navbar } from "@/components/Navbar";

export default function AppLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container py-6 sm:py-10">{children}</main>
    </div>
  );
}
