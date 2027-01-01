import { Progress } from '@chakra-ui/react';

interface MeterBarProps {
    label: string;
    value: number;
    max: number;
    color: string;
}

export function MeterBar({ label, value, max, color }: MeterBarProps) {
    return (
        <Progress.Root value={value} max={max || 1} aria-label={label} w="120px">
            <Progress.Track h="16px" borderRadius="md" bg="surface.tertiary">
                <Progress.Range bg={color} borderRadius="md" />
            </Progress.Track>
        </Progress.Root>
    );
}
