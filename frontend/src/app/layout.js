import "./globals.css";

export const metadata = {
  title: "RouteSphere | Fleet, Dispatch & Real-Time Delivery Platform",
  description: "Enterprise logistics operations, live tracking, and AI dispatch intelligence.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}