import { Portal, Stack, Toast, Toaster as ChakraToaster, createToaster } from '@chakra-ui/react';

export const toaster = createToaster({ placement: 'bottom-end', pauseOnPageIdle: true, max: 3 });

export function Toaster() {
    return (
        <Portal>
            <ChakraToaster toaster={toaster} insetInline={{ mdDown: '4' }}>
                {(toast) => (
                    <Toast.Root width={{ md: 'sm' }}>
                        <Toast.Indicator />
                        <Stack flex="1" gap="1">
                            <Toast.Title>{toast.title}</Toast.Title>
                        </Stack>
                        {toast.action && <Toast.ActionTrigger>{toast.action.label}</Toast.ActionTrigger>}
                        <Toast.CloseTrigger />
                    </Toast.Root>
                )}
            </ChakraToaster>
        </Portal>
    );
}
