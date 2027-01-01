import { Badge, Box, HStack, Text } from '@chakra-ui/react';
import {
    closestCorners,
    KeyboardSensor,
    MouseSensor,
    pointerWithin,
    TouchSensor,
    useDroppable,
    useSensor,
    useSensors,
    type Announcements,
    type CollisionDetection,
    type KeyboardCoordinateGetter,
} from '@dnd-kit/core';
import type { ReactNode } from 'react';
import { CANDIDATE_STATUS_LABELS, type Candidate, type CandidateStatus } from '../../types';

// With a pointer, the column under it wins. A keyboard drag has no pointer.
export const collisionDetection: CollisionDetection = (args) =>
    args.pointerCoordinates ? pointerWithin(args) : closestCorners(args);

/** Left and right arrows jump to the neighbouring column. */
const columnCoordinates: KeyboardCoordinateGetter = (event, { context }) => {
    const step = event.code === 'ArrowRight' ? 1 : event.code === 'ArrowLeft' ? -1 : 0;
    const { collisionRect, droppableRects } = context;
    if (!step || !collisionRect) return undefined;
    event.preventDefault();

    const columns = [...droppableRects.values()].sort((a, b) => a.left - b.left);
    const center = collisionRect.left + collisionRect.width / 2;
    const current = columns.findIndex((c) => center >= c.left && center <= c.right);
    const next = columns[current + step];
    return next ? { x: next.left + (next.width - collisionRect.width) / 2, y: next.top + 60 } : undefined;
};

export function useBoardSensors() {
    return useSensors(
        useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
        // Holding before dragging keeps swipes scrolling the board.
        useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: columnCoordinates }),
    );
}

export function announcements(candidates: Candidate[]): Announcements {
    const name = (id: string | number) => {
        const found = candidates.find((c) => c.id === id);
        return found ? `${found.firstName} ${found.lastName}` : 'Candidate';
    };
    const stage = (id: string | number | undefined) =>
        id ? CANDIDATE_STATUS_LABELS[id as CandidateStatus] : 'no stage';

    return {
        onDragStart: ({ active }) => `Picked up ${name(active.id)}.`,
        onDragOver: ({ active, over }) => `${name(active.id)} is over ${stage(over?.id)}.`,
        onDragEnd: ({ active, over }) => `${name(active.id)} was dropped on ${stage(over?.id)}.`,
        onDragCancel: ({ active }) => `Moving ${name(active.id)} was cancelled.`,
    };
}

export function StageColumn({
    status,
    count,
    children,
}: {
    status: CandidateStatus;
    count: number;
    children: ReactNode;
}) {
    const { setNodeRef, isOver } = useDroppable({ id: status });

    return (
        <Box
            ref={setNodeRef}
            data-stage={status}
            flex={1}
            minW="200px"
            bg={isOver ? 'brand.50' : 'surface.secondary'}
            borderRadius="xl"
            border="1px solid"
            borderColor={isOver ? 'brand.400' : 'border.default'}
            transition="background 0.2s, border-color 0.2s"
        >
            <Box p={3} borderBottom="1px solid" borderColor="border.default" bg="white" borderTopRadius="xl">
                <HStack justify="space-between">
                    <Text fontSize="sm" fontWeight="700" color="text.primary">
                        {CANDIDATE_STATUS_LABELS[status]}
                    </Text>
                    <Badge bg="brand.50" color="brand.600" borderRadius="full" px={2} fontSize="xs">
                        {count}
                    </Badge>
                </HStack>
            </Box>
            <Box p={2} minH="400px">
                {children}
                {count === 0 && (
                    <Box textAlign="center" py={8}>
                        <Text fontSize="xs" color="text.muted">
                            No candidates
                        </Text>
                    </Box>
                )}
            </Box>
        </Box>
    );
}
