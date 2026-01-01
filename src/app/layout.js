import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import SidebarLayout from "@/components/SidebarLayout";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "react-datepicker/dist/react-datepicker.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Bulletproof Vehicle Requisition System (TDAP)",
  description:
    "Frontend-only requisition form and price quotation viewer for bulletproof vehicle allocation within the Transport Department, Government of Punjab.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <SidebarLayout>
            <Navbar />
            <main className="flex-1">{children}</main>
          </SidebarLayout>
        </AuthProvider>
      </body>
    </html>
  );
}
