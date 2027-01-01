import { Clipboard, IconButton } from '@chakra-ui/react';

export function CopyButton({ value, label }: { value: string; label: string }) {
    return (
        <Clipboard.Root value={value} timeout={1500}>
            <Clipboard.Trigger asChild>
                <IconButton variant="ghost" size="2xs" color="text.secondary" aria-label={`Copy ${label}`}>
                    <Clipboard.Indicator
                        copied={
                            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                                check
                            </span>
                        }
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                            content_copy
                        </span>
                    </Clipboard.Indicator>
                </IconButton>
            </Clipboard.Trigger>
        </Clipboard.Root>
    );
}
