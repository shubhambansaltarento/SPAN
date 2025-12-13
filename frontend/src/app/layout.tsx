import type { Metadata } from 'next';
import '@/styles/globals.css';

export const metadata: Metadata = {
    title: 'Project SPAN - AI Code Generator',
    description: 'Transform natural language into production-ready code with AI-powered schema generation',
    keywords: ['AI', 'code generator', 'schema', 'Next.js', 'React', 'Angular', 'Vue'],
    authors: [{ name: 'Project SPAN Team' }],
    openGraph: {
        title: 'Project SPAN - AI Code Generator',
        description: 'Transform natural language into production-ready code',
        type: 'website',
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            </head>
            <body className="min-h-screen bg-dark-950 text-dark-50 antialiased">
                <div className="flex min-h-screen">
                    {children}
                </div>
            </body>
        </html>
    );
}
