import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { DndContext, DragOverlay, type DragEndEvent, type DragStartEvent } from '@dnd-kit/core';
import { Box, Text, HStack, Badge, Button } from '@chakra-ui/react';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { CANDIDATE_STATUS_LABELS, type CandidateStatus } from '../../types';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useCandidates, candidateStore } from '../../hooks/useDemoData';
import { changeWithUndo } from '../../utils/changeWithUndo';
import { CandidateCard } from './CandidateCard';
import { announcements, collisionDetection, StageColumn, useBoardSensors } from './board';

const PIPELINE_COLUMNS: CandidateStatus[] = [
    'new',
    'screening',
    'interview',
    'technical_interview',
    'offer',
    'hired',
    'rejected',
];

export function RecruitmentPipeline() {
    const { hasPermission } = useAuth();
    if (!hasPermission('access_candidates')) {
        return (
            <Box textAlign="center" py={20}>
                <Text fontSize="lg" fontWeight="700">
                    Access Denied
                </Text>
            </Box>
        );
    }

    const candidates = useCandidates();
    const [draggedId, setDraggedId] = useState<string | null>(null);
    // A dropped card gets a new layoutId, so it does not fly back from the column it was dragged out of.
    const [drops, setDrops] = useState<Record<string, number>>({});
    const sensors = useBoardSensors();
    const [movedId, setMovedId] = useState<string | null>(null);
    // On touch devices each card also offers a stage selector, as an alternative to dragging.
    const isTouch = useMediaQuery('(pointer: coarse)');

    const handleDragStart = ({ active }: DragStartEvent) => setDraggedId(String(active.id));

    const handleDragEnd = ({ active, over }: DragEndEvent) => {
        setDraggedId(null);
        const id = String(active.id);
        const status = over?.id as CandidateStatus | undefined;
        if (!status || candidates.find((c) => c.id === id)?.status === status) return;
        setDrops((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
        moveCandidate(id, status);
    };

    const moveCandidate = (id: string, status: CandidateStatus) => {
        const moved = candidates.find((c) => c.id === id);
        if (!moved || moved.status === status) return;
        setMovedId(id);
        changeWithUndo(candidateStore, {
            id,
            update: (c) => ({ ...c, status }),
            message: (c) => `${c.firstName} ${c.lastName} moved to ${CANDIDATE_STATUS_LABELS[c.status]}`,
            moveToEnd: true,
        });
    };

    const dragged = candidates.find((c) => c.id === draggedId);

    return (
        <Box>
            <PageHeader
                title="Recruitment Pipeline"
                subtitle={isTouch ? 'Hold a card to drag it, or pick its stage' : 'Drag candidates between stages'}
            />

            <DndContext
                sensors={sensors}
                collisionDetection={collisionDetection}
                accessibility={{ announcements: announcements(candidates) }}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragCancel={() => setDraggedId(null)}
            >
                <Box overflowX="auto" pb={4}>
                    <HStack gap={4} align="start" minW="1400px">
                        {PIPELINE_COLUMNS.map((status) => {
                            const columnCandidates = candidates.filter((c) => c.status === status);
                            return (
                                <StageColumn key={status} status={status} count={columnCandidates.length}>
                                    {columnCandidates.map((cand) => (
                                        <motion.div
                                            key={cand.id}
                                            layoutId={`${cand.id}-${drops[cand.id] ?? 0}`}
                                            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                                            style={{ position: 'relative', zIndex: movedId === cand.id ? 1 : 0 }}
                                        >
                                            <CandidateCard
                                                candidate={cand}
                                                stages={isTouch ? PIPELINE_COLUMNS : undefined}
                                                onStageChange={(next) => moveCandidate(cand.id, next)}
                                            />
                                        </motion.div>
                                    ))}
                                </StageColumn>
                            );
                        })}
                    </HStack>
                </Box>
                <DragOverlay dropAnimation={null}>
                    {dragged && <CandidateCard candidate={dragged} overlay />}
                </DragOverlay>
            </DndContext>
        </Box>
    );
}
