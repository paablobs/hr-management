import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Box, Text, HStack, Badge, Button } from '@chakra-ui/react';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { CANDIDATE_STATUS_LABELS, type CandidateStatus } from '../../types';
import { getInitials } from '../../utils/format';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useCandidates, candidateStore } from '../../hooks/useDemoData';
import { changeWithUndo } from '../../utils/changeWithUndo';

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
    const [overStatus, setOverStatus] = useState<CandidateStatus | null>(null);
    const [movedId, setMovedId] = useState<string | null>(null);
    // Native drag and drop does not work by touch, so those devices get a stage selector.
    const isTouch = useMediaQuery('(pointer: coarse)');

    const handleDragStart = (e: React.DragEvent, id: string) => {
        e.dataTransfer.setData('text/plain', id);
        setDraggedId(id);
    };

    const handleDragEnd = () => {
        setDraggedId(null);
        setOverStatus(null);
    };

    const handleDrop = (status: CandidateStatus) => {
        if (draggedId) moveCandidate(draggedId, status);
        handleDragEnd();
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

    const handleDragOver = (e: React.DragEvent, status: CandidateStatus) => {
        if (!draggedId) return;
        e.preventDefault();
        setOverStatus(status);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOverStatus(null);
    };

    return (
        <Box>
            <PageHeader
                title="Recruitment Pipeline"
                subtitle={isTouch ? 'Pick a stage on each card' : 'Drag candidates between stages'}
            />

            <Box overflowX="auto" pb={4}>
                <HStack gap={4} align="start" minW="1400px">
                    {PIPELINE_COLUMNS.map((status) => {
                        const columnCandidates = candidates.filter((c) => c.status === status);
                        return (
                            <Box
                                key={status}
                                flex={1}
                                minW="200px"
                                bg={overStatus === status ? 'brand.50' : 'surface.secondary'}
                                borderRadius="xl"
                                border="1px solid"
                                borderColor={overStatus === status ? 'brand.400' : 'border.default'}
                                transition="background 0.2s, border-color 0.2s"
                                onDragOver={(e: React.DragEvent) => handleDragOver(e, status)}
                                onDragLeave={handleDragLeave}
                                onDrop={() => handleDrop(status)}
                            >
                                <Box
                                    p={3}
                                    borderBottom="1px solid"
                                    borderColor="border.default"
                                    bg="white"
                                    borderTopRadius="xl"
                                >
                                    <HStack justify="space-between">
                                        <Text fontSize="sm" fontWeight="700" color="text.primary">
                                            {CANDIDATE_STATUS_LABELS[status]}
                                        </Text>
                                        <Badge bg="brand.50" color="brand.600" borderRadius="full" px={2} fontSize="xs">
                                            {columnCandidates.length}
                                        </Badge>
                                    </HStack>
                                </Box>
                                <Box p={2} minH="400px">
                                    {columnCandidates.map((cand) => (
                                        <motion.div
                                            key={cand.id}
                                            layoutId={cand.id}
                                            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                                            style={{ position: 'relative', zIndex: movedId === cand.id ? 1 : 0 }}
                                        >
                                            <Box
                                                bg="white"
                                                p={3}
                                                borderRadius="lg"
                                                border="1px solid"
                                                borderColor="border.default"
                                                mb={2}
                                                cursor="grab"
                                                draggable={!isTouch}
                                                onDragStart={(e: React.DragEvent) => handleDragStart(e, cand.id)}
                                                onDragEnd={handleDragEnd}
                                                opacity={draggedId === cand.id ? 0.4 : 1}
                                                _hover={{ boxShadow: 'md', borderColor: 'brand.300' }}
                                                transition="all 0.2s"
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
                                                            {getInitials(cand.firstName, cand.lastName)}
                                                        </Text>
                                                    </Box>
                                                    <Box>
                                                        <Text fontSize="sm" fontWeight="600" color="text.primary">
                                                            {cand.firstName} {cand.lastName}
                                                        </Text>
                                                    </Box>
                                                </HStack>
                                                <Text fontSize="xs" color="text.secondary" mb={2}>
                                                    {cand.desiredPosition}
                                                </Text>
                                                <HStack gap={1} flexWrap="wrap">
                                                    {cand.skills.slice(0, 2).map((s) => (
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
                                                {isTouch && (
                                                    <select
                                                        aria-label={`Stage for ${cand.firstName} ${cand.lastName}`}
                                                        value={cand.status}
                                                        onChange={(e) =>
                                                            moveCandidate(cand.id, e.target.value as CandidateStatus)
                                                        }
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
                                                        {PIPELINE_COLUMNS.map((s) => (
                                                            <option key={s} value={s}>
                                                                {CANDIDATE_STATUS_LABELS[s]}
                                                            </option>
                                                        ))}
                                                    </select>
                                                )}
                                            </Box>
                                        </motion.div>
                                    ))}
                                    {columnCandidates.length === 0 && (
                                        <Box textAlign="center" py={8}>
                                            <Text fontSize="xs" color="text.muted">
                                                No candidates
                                            </Text>
                                        </Box>
                                    )}
                                </Box>
                            </Box>
                        );
                    })}
                </HStack>
            </Box>
        </Box>
    );
}
