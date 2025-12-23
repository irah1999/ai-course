import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Course Platform | Interactive Learning with Prof. Alex',
  description: 'Transform your PDF slide decks into engaging, interactive AI-led courses. Powered by Retell AI and Next.js.',
  keywords: ['AI', 'Course', 'Education', 'Retell AI', 'Interactive', 'Learning', 'EdTech'],
  authors: [{ name: 'Prof. Alex' }],
  openGraph: {
    title: 'AI Course Platform',
    description: 'Experience the future of online learning with real-time AI instruction.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="antialiased">
      <body className="min-h-screen bg-background text-text-primary">
        {children}
      </body>
    </html>
  );
}
