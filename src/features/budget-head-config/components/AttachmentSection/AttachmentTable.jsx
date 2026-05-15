import React from 'react';
import {
    MdOutlineInsertDriveFile, // Outline Doc Icon
    MdOutlineLink,            // Outline Link Icon
    MdOutlineVisibility,
} from 'react-icons/md';
import {RiDeleteBin6Line} from 'react-icons/ri';
import Button from '../../../../components/ui/Button/Button';
import DataTable from '../../../../components/ui/DataTable/DataTable';
import { formatSize } from './useAttachments';

const AttachmentTable = ({ attachments = [], onView, onDelete, showDelete = true }) => {
    const handleViewAction = (att) => {
        if (att.type === 'url') {
            window.open(att.url, '_blank', 'noopener,noreferrer');
        } else {
            onView(att);
        }
    };

    const columns = [
        {
            key: 'fileName',
            label: 'File Name',
            render: (fileName, row) => {
                const isFile = row.type === 'file';
                // Both icons now use the Blue theme
                const Icon = isFile ? MdOutlineInsertDriveFile : MdOutlineLink;
                const themeBlue = '#1976d2'; 

                return (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                        <Icon style={{ fontSize: '20px', color: themeBlue }} />
                        
                        <span style={{ fontWeight: 500, color: '#333' }}>
                            {fileName}
                        </span>

                        {isFile && row.size && (
                            <span style={{ fontSize: '12px', color: '#666' }}>
                                ({formatSize(row.size)})
                            </span>
                        )}

                        {/* URL Tag: Blue text with light blue background */}
                        {!isFile && (
                            <span style={{ 
                                backgroundColor: '#e3f2fd', 
                                color: themeBlue, 
                                padding: '2px 8px', 
                                borderRadius: '4px', 
                                fontSize: '11px', 
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                marginLeft: '4px'
                            }}>
                                URL
                            </span>
                        )}
                    </div>
                );
            }
        },
        {
            key: 'actions',
            label: 'Action',
            render: (_, row) => (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                    <Button
                        variant="muted"
                        size="xs"
                        icon={MdOutlineVisibility}
                        onClick={() => handleViewAction(row)}
                    >
                        View
                    </Button>
                    {showDelete && (
                        <Button
                            variant="close"
                            size="xs"
                            icon={RiDeleteBin6Line}
                            onClick={() => onDelete(row.localId)}
                        >
                            Delete
                        </Button>
                    )}
                </div>
            )
        }
    ];

    const tableData = attachments.map((att, idx) => ({
        ...att,
        id: att.localId || idx
    }));

    return (
        <div className="attachment-table-wrap" style={{ marginTop: '6px' }}>
            <DataTable 
                columns={columns} 
                data={tableData} 
                emptyMessage="No attachments yet. Use Upload File or Attach URL to add attachments."
            />
        </div>
    );
};

export default AttachmentTable;