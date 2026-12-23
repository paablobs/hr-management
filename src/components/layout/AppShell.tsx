import { useState } from 'react';
import { Box, Drawer, Portal } from '@chakra-ui/react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppShellProps {
    children: React.ReactNode;
    title: string;
    currentPath: string;
    onNavigate: (path: string) => void;
}

export function AppShell({ children, title, currentPath, onNavigate }: AppShellProps) {
    const [collapsed, setCollapsed] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const isMobile = useMediaQuery('(max-width: 767px)');

    const navigateFromMenu = (path: string) => {
        setMenuOpen(false);
        onNavigate(path);
    };

    return (
        <Box display="flex" minH="100vh" bg="surface.secondary">
            {isMobile ? (
                <Drawer.Root open={menuOpen} onOpenChange={(e) => setMenuOpen(e.open)} placement="start">
                    <Portal>
                        <Drawer.Backdrop />
                        <Drawer.Positioner>
                            <Drawer.Content maxW="260px" aria-label="Menu">
                                <Sidebar currentPath={currentPath} onNavigate={navigateFromMenu} inDrawer />
                            </Drawer.Content>
                        </Drawer.Positioner>
                    </Portal>
                </Drawer.Root>
            ) : (
                <Sidebar currentPath={currentPath} onNavigate={onNavigate} collapsed={collapsed} />
            )}
            <Box flex={1} minW={0} ml={isMobile ? 0 : collapsed ? '72px' : '260px'} transition="margin-left 0.2s ease">
                <TopBar
                    title={title}
                    menuIcon={isMobile || collapsed ? 'menu' : 'menu_open'}
                    onToggleSidebar={() => (isMobile ? setMenuOpen(true) : setCollapsed(!collapsed))}
                />
                <Box as="main" p={{ base: 4, md: 6 }}>
                    {children}
                </Box>
            </Box>
        </Box>
    );
}
