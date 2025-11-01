import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import { Toaster } from "@/components/ui/sonner"

export default function Layout() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <Navbar />
      <main className="p-6 max-w-4xl mx-auto">
        <Outlet />
      </main>
      <Toaster />
    </div>
  );
}
