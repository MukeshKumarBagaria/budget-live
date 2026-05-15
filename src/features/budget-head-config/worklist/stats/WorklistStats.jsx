import React from 'react';
import { MdOutlineChecklist, MdOutlineThumbUp, MdOutlineHourglassTop, MdOutlineCancel } from 'react-icons/md';
import './WorklistStats.css';
import StatusIcon from '../../../../components/ui/StatusIcon';
import { Box } from '@mui/material';

const CARD_ICONS = {
    total: MdOutlineChecklist,
    approved: MdOutlineThumbUp,
    pending: MdOutlineHourglassTop,
    rejected: MdOutlineCancel,
};

const WorklistStats = ({ cards }) => {
    return (
        <div className="worklist-stats">
            {cards.map((card) => {
                const Icon = CARD_ICONS[card.tone] || MdOutlineChecklist;
                const hasBkd = card.breakdown && (card.breakdown.draft > 0 || card.breakdown.inProcess > 0);

                return (
                    <article
                        key={card.label}
                        className={`worklist-stats__card worklist-stats__card--${card.tone}`}
                    >

                         <Box sx={{ position: 'absolute', top: 14, right: 14 }}>
                            <StatusIcon icon={Icon} tone={card.tone} size="md" />
                        </Box>

                        <p className="worklist-stats__label">{card.label}</p>

                        <p className="worklist-stats__value">
                            {String(card.value).padStart(2, '0')}
                        </p>

                        {hasBkd && (
                            <div className="worklist-stats__breakdown">
                                <div className="worklist-stats__breakdown-item worklist-stats__breakdown-item--draft">
                                    <span className="worklist-stats__breakdown-dot" />
                                    <span className="worklist-stats__breakdown-text">
                                        {card.breakdown.draftLabel ?? 'Draft'}
                                    </span>
                                    <span className="worklist-stats__breakdown-count">
                                        {String(card.breakdown.draft).padStart(2, '0')}
                                    </span>
                                </div>
                                <div className="worklist-stats__breakdown-divider" />
                                <div className="worklist-stats__breakdown-item worklist-stats__breakdown-item--process">
                                    <span className="worklist-stats__breakdown-dot" />
                                    <span className="worklist-stats__breakdown-text">
                                        {card.breakdown.inProcessLabel ?? 'In Process'}
                                    </span>
                                    <span className="worklist-stats__breakdown-count">
                                        {String(card.breakdown.inProcess).padStart(2, '0')}
                                    </span>
                                </div>
                            </div>
                        )}
                    </article>
                );
            })}
        </div>
    );
};

export default WorklistStats;