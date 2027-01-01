import { Badge, Box, HStack, Text } from '@chakra-ui/react';
import { useDraggable } from '@dnd-kit/core';
import { CANDIDATE_STATUS_LABELS, type Candidate, type CandidateStatus } from '../../types';
import { getInitials } from '../../utils/format';

interface CandidateCardProps {
    candidate: Candidate;
    /** The copy that follows the pointer while dragging. */
    overlay?: boolean;
    /** When given, the card shows a stage selector. */
    stages?: CandidateStatus[];
    onStageChange?: (stage: CandidateStatus) => void;
}

// Events from the selector must not start a drag.
const stop = (e: React.SyntheticEvent) => e.stopPropagation();

export function CandidateCard({ candidate, overlay = false, stages, onStageChange }: CandidateCardProps) {
    const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
        id: overlay ? `${candidate.id}-overlay` : candidate.id,
        disabled: overlay,
    });

    return (
        <Box
            ref={setNodeRef}
            {...attributes}
            {...listeners}
            data-candidate={overlay ? undefined : candidate.id}
            bg="white"
            p={3}
            borderRadius="lg"
            border="1px solid"
            borderColor={overlay ? 'brand.400' : 'border.default'}
            boxShadow={overlay ? 'lg' : undefined}
            mb={2}
            cursor={overlay ? 'grabbing' : 'grab'}
            opacity={isDragging ? 0.4 : 1}
            userSelect="none"
            _hover={{ boxShadow: 'md', borderColor: 'brand.300' }}
            _focusVisible={{ outline: '2px solid', outlineColor: 'brand.500' }}
            transition="box-shadow 0.2s, border-color 0.2s"
        >
            <HStack gap={2} mb={2}>
                <Box
                    w="28px"
                    h="28px"
                    borderRadius="md"
                    bg="purple.50"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                >
                    <Text fontSize="10px" fontWeight="700" color="purple.600">
                        {getInitials(candidate.firstName, candidate.lastName)}
                    </Text>
                </Box>
                <Text fontSize="sm" fontWeight="600" color="text.primary">
                    {candidate.firstName} {candidate.lastName}
                </Text>
            </HStack>
            <Text fontSize="xs" color="text.secondary" mb={2}>
                {candidate.desiredPosition}
            </Text>
            <HStack gap={1} flexWrap="wrap">
                {candidate.skills.slice(0, 2).map((s) => (
                    <Badge
                        key={s}
                        bg="surface.tertiary"
                        color="text.secondary"
                        borderRadius="md"
                        px={1.5}
                        fontSize="9px"
                    >
                        {s}
                    </Badge>
                ))}
            </HStack>
            {stages && (
                <select
                    aria-label={`Stage for ${candidate.firstName} ${candidate.lastName}`}
                    value={candidate.status}
                    onChange={(e) => onStageChange?.(e.target.value as CandidateStatus)}
                    onMouseDown={stop}
                    onTouchStart={stop}
                    onKeyDown={stop}
                    style={{
                        width: '100%',
                        marginTop: '8px',
                        padding: '8px',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                        background: 'white',
                        fontSize: '14px',
                    }}
                >
                    {stages.map((s) => (
                        <option key={s} value={s}>
                            {CANDIDATE_STATUS_LABELS[s]}
                        </option>
                    ))}
                </select>
            )}
        </Box>
    );
}
