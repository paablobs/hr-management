import { useState, useEffect, useRef } from 'react';
import { ChakraProvider } from './contexts/ChakraProvider';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AppShell } from './components/layout/AppShell';
import { LoginPage } from './features/auth/LoginPage';
import { Dashboard } from './features/dashboard/Dashboard';
import { EmployeeList } from './features/employees/EmployeeList';
import { EmployeeDetail } from './features/employees/EmployeeDetail';
import { VacationManagement } from './features/vacations/VacationManagement';
import { SalaryOverview } from './features/salary/SalaryOverview';
import { AccountingModule } from './features/accounting/AccountingModule';
import { RecruitmentModule } from './features/recruitment/RecruitmentModule';
import { RecruitmentPipeline } from './features/recruitment/RecruitmentPipeline';
import { OrgChartView } from './features/org-chart/OrgChartView';
import { AnalyticsDashboard } from './features/analytics/AnalyticsDashboard';
import { SettingsModule } from './features/settings/SettingsModule';
import { MotionConfig } from 'framer-motion';
import { PageTransition } from './components/ui/motion';
import { Toaster, toaster } from './components/ui/toaster';
import { EmptyState } from './components/ui/EmptyState';
import { findNavPath, fromUrl, toUrl } from './utils/routes';

interface AppProps {
    initialPath: string;
}

function getTitle(path: string): string {
    const titles: Record<string, string> = {
        '/dashboard': 'Dashboard',
        '/employees': 'Employees',
        '/vacations': 'Vacations',
        '/salary': 'Salary',
        '/accounting': 'Accounting',
        '/recruitment': 'Recruitment',
        '/recruitment/pipeline': 'Pipeline',
        '/org-chart': 'Org Chart',
        '/analytics': 'Analytics',
        '/settings': 'Settings',
    };
    if (path.startsWith('/employees/')) return 'Employee Details';
    return titles[path] || 'Dashboard';
}

function AppContent({ initialPath }: AppProps) {
    const { isReady, user } = useAuth();
    const [currentPath, setCurrentPath] = useState(initialPath);
    const prevUserId = useRef<string | undefined>(undefined);

    useEffect(() => {
        const handlePopState = () => setCurrentPath(fromUrl(window.location.pathname));
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const navigate = (path: string) => {
        window.history.pushState(null, '', toUrl(path));
        setCurrentPath(path);
        window.scrollTo(0, 0);
    };

    // After logout, the next account starts on the dashboard.
    useEffect(() => {
        if (prevUserId.current && !user) {
            navigate('/dashboard');
            // The next account must not be able to undo this one's changes.
            toaster.remove();
        }
        prevUserId.current = user?.id;
    }, [user]);

    if (!isReady) return null;

    if (!user) {
        return <LoginPage />;
    }

    const renderContent = () => {
        if (!findNavPath(user.role, currentPath)) {
            return (
                <EmptyState
                    icon="lock"
                    title="Access denied"
                    description="Your role does not have access to this section"
                    action={{ label: 'Go to dashboard', onClick: () => navigate('/dashboard') }}
                />
            );
        }
        if (currentPath === '/dashboard') return <Dashboard />;
        if (currentPath === '/employees') return <EmployeeList onNavigate={navigate} />;
        if (currentPath.startsWith('/employees/')) {
            const id = currentPath.split('/')[2];
            return <EmployeeDetail employeeId={id} onBack={() => navigate('/employees')} />;
        }
        if (currentPath === '/vacations') return <VacationManagement />;
        if (currentPath === '/salary') return <SalaryOverview />;
        if (currentPath === '/accounting') return <AccountingModule />;
        if (currentPath === '/recruitment') return <RecruitmentModule onNavigate={navigate} />;
        if (currentPath === '/recruitment/pipeline') return <RecruitmentPipeline />;
        if (currentPath === '/org-chart') return <OrgChartView />;
        if (currentPath === '/analytics') return <AnalyticsDashboard />;
        if (currentPath === '/settings') return <SettingsModule />;
        return <Dashboard />;
    };

    return (
        <AppShell title={getTitle(currentPath)} currentPath={currentPath} onNavigate={navigate}>
            <PageTransition key={currentPath}>{renderContent()}</PageTransition>
        </AppShell>
    );
}

export default function App({ initialPath }: AppProps) {
    return (
        <ChakraProvider>
            <MotionConfig reducedMotion="user">
                <AuthProvider>
                    <AppContent initialPath={initialPath} />
                </AuthProvider>
                <Toaster />
            </MotionConfig>
        </ChakraProvider>
    );
}
