import React, { useState, useEffect } from 'react';
import styles from './TaskEditModal.module.css';

interface Task {
  _id: string;
  agent_name: string;
  role: string;
  primary_responsibility: string;
  business_location: string;
  target_markets: string[];
  industry: string;
  sub_industry: string;
  attached_sops: string;
  cluster?: string[];
  company_size?: string;
  budget?: string;
  goal?: string;
  task_data?: any;
  department_id: string;
  department_name: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  brief?: string;
  expected_output?: string;
  duration?: string;
  agent_compliance_responsibilities: Array<{
    regulatory_body: string;
    obligation: string;
    reasoning: string;
  }>;
}

interface TaskEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task;
  onUpdate: (updatedTask: Task) => void;
}

const TaskEditModal: React.FC<TaskEditModalProps> = ({
  isOpen,
  onClose,
  task,
  onUpdate
}) => {
  console.log('TaskEditModal render:', { isOpen, task });
  const [formData, setFormData] = useState<Task>(task);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData(task);
    }
  }, [isOpen, task]);

  const handleInputChange = (field: keyof Task, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleArrayInputChange = (field: keyof Task, value: string) => {
    const arrayValue = value.split(',').map(item => item.trim()).filter(item => item);
    setFormData(prev => ({
      ...prev,
      [field]: arrayValue
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await onUpdate(formData);
    } catch (error) {
      console.error('Error updating task:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    console.log('TaskEditModal not open, returning null');
    return null;
  }
  
  console.log('TaskEditModal rendering modal');

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <h2>Edit Task</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <img src="/Assets/x.svg" alt="Close" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formContent}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Agent Name</label>
                <input
                  type="text"
                  value={formData.agent_name}
                  onChange={(e) => handleInputChange('agent_name', e.target.value)}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>Role</label>
                <input
                  type="text"
                  value={formData.role}
                  onChange={(e) => handleInputChange('role', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Primary Responsibility</label>
              <textarea
                value={formData.primary_responsibility}
                onChange={(e) => handleInputChange('primary_responsibility', e.target.value)}
                required
                rows={3}
              />
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Business Location</label>
                <input
                  type="text"
                  value={formData.business_location}
                  onChange={(e) => handleInputChange('business_location', e.target.value)}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>Industry</label>
                <input
                  type="text"
                  value={formData.industry}
                  onChange={(e) => handleInputChange('industry', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Sub Industry</label>
                <input
                  type="text"
                  value={formData.sub_industry}
                  onChange={(e) => handleInputChange('sub_industry', e.target.value)}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  required
                >
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Target Markets (comma-separated)</label>
              <input
                type="text"
                value={formData.target_markets.join(', ')}
                onChange={(e) => handleArrayInputChange('target_markets', e.target.value)}
                placeholder="e.g., United States, United Kingdom, Canada"
              />
            </div>

            <div className={styles.formGroup}>
              <label>Cluster (comma-separated)</label>
              <input
                type="text"
                value={formData.cluster?.join(', ') || ''}
                onChange={(e) => handleArrayInputChange('cluster', e.target.value)}
                placeholder="e.g., content marketing, social media marketing"
              />
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Company Size</label>
                <input
                  type="text"
                  value={formData.company_size || ''}
                  onChange={(e) => handleInputChange('company_size', e.target.value)}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Budget</label>
                <input
                  type="text"
                  value={formData.budget || ''}
                  onChange={(e) => handleInputChange('budget', e.target.value)}
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Goal</label>
              <textarea
                value={formData.goal || ''}
                onChange={(e) => handleInputChange('goal', e.target.value)}
                rows={3}
              />
            </div>

            <div className={styles.formGroup}>
              <label>Attached SOPs</label>
              <textarea
                value={formData.attached_sops}
                onChange={(e) => handleInputChange('attached_sops', e.target.value)}
                rows={3}
              />
            </div>

            <div className={styles.formGroup}>
              <label>Brief</label>
              <textarea
                value={formData.brief || ''}
                onChange={(e) => handleInputChange('brief', e.target.value)}
                rows={3}
              />
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Expected Output</label>
                <input
                  type="text"
                  value={formData.expected_output || ''}
                  onChange={(e) => handleInputChange('expected_output', e.target.value)}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Duration</label>
                <input
                  type="text"
                  value={formData.duration || ''}
                  onChange={(e) => handleInputChange('duration', e.target.value)}
                  placeholder="e.g., 2-3 weeks"
                />
              </div>
            </div>
          </div>

          <div className={styles.modalFooter}>
            <button 
              type="button" 
              className={styles.cancelButton}
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className={styles.saveButton}
              disabled={isLoading}
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskEditModal;
