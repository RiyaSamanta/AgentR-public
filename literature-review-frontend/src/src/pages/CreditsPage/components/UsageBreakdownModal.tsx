import React from 'react';
import { Modal } from '@components/ui/Modal';
import { UsageBreakdown } from './UsageBreakdown';
import type { MyUsageCreditsResponse } from '../../../services/llmUsage.service';

interface UsageBreakdownModalProps {
    isOpen: boolean;
    onClose: () => void;
    usage: MyUsageCreditsResponse;
}

export const UsageBreakdownModal: React.FC<UsageBreakdownModalProps> = ({ isOpen, onClose, usage }) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Detailed Usage Breakdown">
            <UsageBreakdown usage={usage} />
        </Modal>
    );
};
