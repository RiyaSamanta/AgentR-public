import React from 'react';
import { Modal } from '@components/ui/Modal';
import { TransactionHistoryTable } from './TransactionHistoryTable';
import type { WalletTransaction } from '../../../services/llmUsage.service';

interface WalletHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    transactions: WalletTransaction[];
}

export const WalletHistoryModal: React.FC<WalletHistoryModalProps> = ({ isOpen, onClose, transactions }) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Wallet Transaction History">
            <TransactionHistoryTable transactions={transactions} />
        </Modal>
    );
};
