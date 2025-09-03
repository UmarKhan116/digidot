import React, { useState, useEffect } from 'react';
import styles from './ColumnModal.module.css';

export interface Column {
  id: string;
  name: string;
  isVisible: boolean;
}

export interface ColumnModalProps {
  isOpen: boolean;
  onClose: () => void;
  columns: Column[];
  onUpdateColumns: (updatedColumns: Column[]) => void;
  mode: 'hide' | 'unhide';
}

const ColumnModal: React.FC<ColumnModalProps> = ({
  isOpen,
  onClose,
  columns,
  onUpdateColumns,
  mode
}) => {
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [availableColumns, setAvailableColumns] = useState<Column[]>([]);

  useEffect(() => {
    if (isOpen) {
      // Filter columns based on mode, but exclude the actions column
      const filteredColumns = mode === 'hide' 
        ? columns.filter(col => col.isVisible && col.id !== 'actions')
        : columns.filter(col => !col.isVisible && col.id !== 'actions');
      
      setAvailableColumns(filteredColumns);
      setSelectedColumns([]);
    }
  }, [isOpen, columns, mode]);

  const handleColumnToggle = (columnId: string) => {
    setSelectedColumns(prev => 
      prev.includes(columnId)
        ? prev.filter(id => id !== columnId)
        : [...prev, columnId]
    );
  };

  const handleSelectAll = () => {
    if (selectedColumns.length === availableColumns.length) {
      setSelectedColumns([]);
    } else {
      setSelectedColumns(availableColumns.map(col => col.id));
    }
  };

  const handleUpdateTable = () => {
    if (selectedColumns.length === 0) {
      return;
    }

    const updatedColumns = columns.map(col => {
      // Always keep actions column visible
      if (col.id === 'actions') {
        return { ...col, isVisible: true };
      }
      
      // For other columns, apply hide/unhide logic
      return {
        ...col,
        isVisible: mode === 'hide' 
          ? !selectedColumns.includes(col.id) // Hide selected columns
          : selectedColumns.includes(col.id)  // Show selected columns
      };
    });

    onUpdateColumns(updatedColumns);
    onClose();
  };

  if (!isOpen) return null;

  const modalTitle = mode === 'hide' ? 'Hide Columns' : 'Unhide Columns';
  const updateButtonText = mode === 'hide' ? 'Hide Selected' : 'Show Selected';

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.createNewCampaign}>
        <div className={styles.createNewCampaignChild}></div>
        
        {/* Header */}
        <div className={styles.expandPlanParent}>
          <div className={styles.expandPlan}>{modalTitle}</div>
          <button className={styles.xIcon} onClick={onClose}>
            <img src="/Assets/x.svg" alt="Close" />
          </button>
        </div>

        {/* Content */}
        <div className={styles.createNewCampaignInner}>
          <div className={styles.instanceParent}>
            <div className={styles.enterYourCompanyRoleWrapper}>
              <div className={styles.enterYourCompany}>
                {availableColumns.length > 0 
                  ? `Select columns to ${mode} (${selectedColumns.length} selected)`
                  : `No columns available to ${mode}`
                }
              </div>
            </div>

            {/* Column Selection */}
            {availableColumns.length > 0 && (
              <div className={styles.columnSelectionContainer}>
                <div className={styles.selectAllContainer}>
                  <label className={styles.selectAllLabel}>
                    <input
                      type="checkbox"
                      checked={selectedColumns.length === availableColumns.length}
                      onChange={handleSelectAll}
                      className={styles.checkbox}
                    />
                    <span>Select All</span>
                  </label>
                </div>

                <div className={styles.columnsList}>
                  {availableColumns.map((column) => (
                    <label key={column.id} className={styles.columnItem}>
                      <input
                        type="checkbox"
                        checked={selectedColumns.includes(column.id)}
                        onChange={() => handleColumnToggle(column.id)}
                        className={styles.checkbox}
                      />
                      <span>{column.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {availableColumns.length === 0 && (
              <div className={styles.noColumnsMessage}>
                {mode === 'hide' 
                  ? 'All columns are already hidden'
                  : 'All columns are already visible'
                }
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className={styles.createNewCampaignCreateNewCampaignInner}>
          <button 
            className={styles.saveChangesWrapper}
            onClick={handleUpdateTable}
            disabled={selectedColumns.length === 0}
          >
            <div className={styles.saveChanges}>{updateButtonText}</div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ColumnModal;
