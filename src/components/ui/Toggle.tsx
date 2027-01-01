import { Switch } from '@chakra-ui/react';

interface ToggleProps {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}

export function Toggle({ label, checked, onChange }: ToggleProps) {
    return (
        <Switch.Root
            checked={checked}
            onCheckedChange={(e) => onChange(e.checked)}
            display="flex"
            justifyContent="space-between"
            w="100%"
        >
            <Switch.Label fontSize="sm" fontWeight="400" color="text.primary">
                {label}
            </Switch.Label>
            <Switch.HiddenInput />
            <Switch.Control _checked={{ bg: 'brand.500' }} />
        </Switch.Root>
    );
}
