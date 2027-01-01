import { SegmentGroup } from '@chakra-ui/react';

interface FilterControlProps {
    label: string;
    value: string;
    options: readonly string[];
    onChange: (value: string) => void;
}

/** Status filter. An empty value means "All". */
export function FilterControl({ label, value, options, onChange }: FilterControlProps) {
    return (
        <SegmentGroup.Root
            aria-label={label}
            value={value || 'all'}
            onValueChange={(e) => onChange(e.value === 'all' ? '' : (e.value ?? ''))}
            bg="surface.tertiary"
            borderRadius="lg"
        >
            <SegmentGroup.Indicator bg="white" />
            {['all', ...options].map((option) => (
                <SegmentGroup.Item key={option} value={option} cursor="pointer">
                    <SegmentGroup.ItemText textTransform="capitalize">{option}</SegmentGroup.ItemText>
                    <SegmentGroup.ItemHiddenInput />
                </SegmentGroup.Item>
            ))}
        </SegmentGroup.Root>
    );
}
