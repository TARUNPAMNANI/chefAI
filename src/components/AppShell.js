'use client';

import { usePathname } from 'next/navigation';
import AuthProvider from '@/components/AuthProvider';
import Sidebar from '@/components/Sidebar';
import ToastProvider from '@/components/Toast';

export default function AppShell({ children }) {
    const pathname = usePathname();
    const isAuthPage = pathname === '/auth';

    return (
        <AuthProvider>
            <ToastProvider>
                {isAuthPage ? (
                    children
                ) : (
                    <div className="app-layout">
                        <Sidebar />
                        <main className="main-content">
                            {children}
                        </main>
                    </div>
                )}
            </ToastProvider>
        </AuthProvider>
    );
}

