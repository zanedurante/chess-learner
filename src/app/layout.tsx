import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chess Learner - Predict the GM Move",
  description:
    "Practice chess by predicting GM Aman Hambleton's moves from his Philidor Defense speedrun",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-900 text-gray-100 min-h-screen">
        <nav className="border-b border-gray-700 px-6 py-3">
          <div className="max-w-5xl mx-auto flex items-center gap-6">
            <a href="/" className="text-xl font-bold text-white">
              Chess Learner
            </a>
            <a
              href="/random"
              className="text-gray-400 hover:text-white transition"
            >
              Random Position
            </a>
            <a
              href="/game"
              className="text-gray-400 hover:text-white transition"
            >
              Full Game
            </a>
          </div>
        </nav>
        <main className="max-w-5xl mx-auto px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
