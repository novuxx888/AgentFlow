import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AgentFlow - Visual AI Agent Workflow Builder',
  description: 'Create LLM-powered agents and connect them into directed graphs',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
