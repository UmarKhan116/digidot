import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styles from './TaskView.module.css';
import ColumnModal, { Column } from '../components/columnModal';
import TaskEditModal from '../components/taskEditModal';
import { applyColumnPreferences, saveColumnPreferences } from '../utils/columnPreferences';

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

const TaskView: React.FC = () => {
  const { departmentId, agentName } = useParams();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSettingsMenuOpen, setIsSettingsMenuOpen] = useState(false);
  const settingsMenuRef = useRef<HTMLDivElement>(null);
  const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
  const [columnModalMode, setColumnModalMode] = useState<'hide' | 'unhide'>('hide');
  const [tableColumns, setTableColumns] = useState<Column[]>([]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isTaskMenuOpen, setIsTaskMenuOpen] = useState<string | null>(null);

  // Initialize columns with saved preferences
  useEffect(() => {
    const defaultColumns: Column[] = [
      { id: 'tasks', name: 'Tasks', isVisible: true },
      { id: 'inputNeeded', name: 'Input Needed', isVisible: true },
      { id: 'expectedOutput', name: 'Expected Output', isVisible: true },
      { id: 'deadline', name: 'Deadline Estimate', isVisible: true },
      { id: 'instructions', name: 'Instructions', isVisible: true },
      { id: 'collaborators', name: 'Human Collaborators', isVisible: true },
      { id: 'status', name: 'Status', isVisible: true },
      { id: 'assignCollaborator', name: 'Assign Collaborator', isVisible: true },
      { id: 'actions', name: 'Actions', isVisible: true }
    ];

    // For now, let's use default columns without saved preferences to ensure all columns are visible
    // const columnsWithPreferences = applyColumnPreferences(defaultColumns, 'taskView');
    setTableColumns(defaultColumns);
    
    // Debug: Check what's in localStorage
    console.log('Current localStorage preferences:', localStorage.getItem('column_preferences'));
  }, []);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        const response = await fetch(`http://localhost:8080/api/tasks/agent/${encodeURIComponent(agentName || '')}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch tasks');
        }
        
        const data = await response.json();
        
        // Process tasks to extract brief, expected_output, and duration from nested structure
        const processedTasks = data.map((task: any) => {
          let brief = '';
          let expected_output = '';
          let duration = '';
          
          // Extract data from nested structure
          if (task.task_data?.response?.result?.[0]?.data?.agent_tasks?.[0]?.tasks?.[0]) {
            const taskDetails = task.task_data.response.result[0].data.agent_tasks[0].tasks[0];
            brief = taskDetails.brief || '';
            expected_output = taskDetails.expected_output || '';
            duration = taskDetails.duration || '';
          }
          
          return {
            ...task,
            brief,
            expected_output,
            duration
          };
        });
        
        setTasks(processedTasks);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    if (agentName) {
      fetchTasks();
    }
  }, [agentName]);

  // Close settings menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsMenuRef.current && !settingsMenuRef.current.contains(event.target as Node)) {
        setIsSettingsMenuOpen(false);
      }
      
      // Close task menu when clicking outside, but not on menu items
      const target = event.target as HTMLElement;
      if (!target.closest(`.${styles.taskMenu}`) && !target.closest(`.${styles.taskMenuContainer}`)) {
        setIsTaskMenuOpen(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSettingsClick = () => {
    setIsSettingsMenuOpen(!isSettingsMenuOpen);
  };

  const handleSettingsAction = (action: string) => {
    console.log(`Settings action: ${action}`);
    switch (action) {
      case 'hideColumn':
        setColumnModalMode('hide');
        setIsColumnModalOpen(true);
        break;
      case 'unhideColumn':
        setColumnModalMode('unhide');
        setIsColumnModalOpen(true);
        break;
      default:
        break;
    }
    setIsSettingsMenuOpen(false);
  };

  const handleUpdateColumns = (updatedColumns: Column[]) => {
    setTableColumns(updatedColumns);
    
    // Save preferences to localStorage only (frontend-only for now)
    const columnVisibility = updatedColumns.reduce((acc, column) => {
      acc[column.id] = column.isVisible;
      return acc;
    }, {} as { [columnId: string]: boolean });
    
    // Use the utility function but only for localStorage
    saveColumnPreferences('taskView', columnVisibility);
  };

  // Function to reset all columns to visible
  const resetColumnPreferences = () => {
    const resetColumns = tableColumns.map(col => ({ ...col, isVisible: true }));
    setTableColumns(resetColumns);
    
    // Clear saved preferences
    localStorage.removeItem('column_preferences');
    console.log('Column preferences reset - all columns should now be visible');
  };

  // Task management functions
  const handleEditTask = (task: Task) => {
    console.log('Edit task clicked:', task);
    setSelectedTask(task);
    setIsEditModalOpen(true);
    setIsTaskMenuOpen(null);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        const response = await fetch(`http://localhost:8080/api/tasks/${taskId}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to delete task');
        }

        // Remove task from local state
        setTasks(prevTasks => prevTasks.filter(task => task._id !== taskId));
        setIsTaskMenuOpen(null);
      } catch (error) {
        console.error('Error deleting task:', error);
        alert('Failed to delete task. Please try again.');
      }
    }
  };

  const handleUpdateTask = async (updatedTask: Task) => {
    try {
      // Update the nested task_data structure to reflect the changes
      const taskToUpdate = {
        ...updatedTask,
        task_data: {
          ...updatedTask.task_data,
          response: {
            ...updatedTask.task_data?.response,
            result: updatedTask.task_data?.response?.result?.map((result: any) => ({
              ...result,
              data: {
                ...result.data,
                agent_tasks: result.data.agent_tasks?.map((agentTask: any) => ({
                  ...agentTask,
                  tasks: agentTask.tasks?.map((task: any) => ({
                    ...task,
                    brief: updatedTask.brief || task.brief,
                    expected_output: updatedTask.expected_output || task.expected_output,
                    duration: updatedTask.duration || task.duration,
                  }))
                }))
              }
            }))
          }
        }
      };

      const response = await fetch(`http://localhost:8080/api/tasks/${updatedTask._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskToUpdate),
      });

      if (!response.ok) {
        throw new Error('Failed to update task');
      }

      const updatedTaskData = await response.json();
      
      // Process the updated task data to extract brief, expected_output, and duration
      let brief = '';
      let expected_output = '';
      let duration = '';
      
      if (updatedTaskData.task_data?.response?.result?.[0]?.data?.agent_tasks?.[0]?.tasks?.[0]) {
        const taskDetails = updatedTaskData.task_data.response.result[0].data.agent_tasks[0].tasks[0];
        brief = taskDetails.brief || '';
        expected_output = taskDetails.expected_output || '';
        duration = taskDetails.duration || '';
      }
      
      const processedUpdatedTask = {
        ...updatedTaskData,
        brief,
        expected_output,
        duration
      };
      
      // Update task in local state
      setTasks(prevTasks => 
        prevTasks.map(task => 
          task._id === updatedTask._id ? processedUpdatedTask : task
        )
      );
      
      setIsEditModalOpen(false);
      setSelectedTask(null);
    } catch (error) {
      console.error('Error updating task:', error);
      alert('Failed to update task. Please try again.');
    }
  };

  const toggleTaskMenu = (taskId: string) => {
    console.log('Toggle task menu:', taskId, 'Current:', isTaskMenuOpen);
    setIsTaskMenuOpen(isTaskMenuOpen === taskId ? null : taskId);
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <button onClick={() => navigate(-1)} className={styles.backButton}>
            ← Back
          </button>
          <h1>Task Details</h1>
        </div>
        <div className={styles.content}>
          <p>Loading tasks...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <button onClick={() => navigate(-1)} className={styles.backButton}>
            ← Back
          </button>
          <h1>Task Details</h1>
        </div>
        <div className={styles.content}>
          <p>Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          ← Back
        </button>
        <h1>Task Details for {agentName}</h1>
      </div>
      <div className={styles.content}>
        {tasks.length === 0 ? (
          <p>No tasks found for this agent.</p>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.tasksTable}>
              <thead>
                <tr>
                  {tableColumns.find(col => col.id === 'tasks')?.isVisible && <th>Tasks</th>}
                  {tableColumns.find(col => col.id === 'inputNeeded')?.isVisible && <th>Input Needed</th>}
                  {tableColumns.find(col => col.id === 'expectedOutput')?.isVisible && <th>Expected Output</th>}
                  {tableColumns.find(col => col.id === 'deadline')?.isVisible && <th>Deadline Estimate</th>}
                  {tableColumns.find(col => col.id === 'instructions')?.isVisible && <th>Instructions</th>}
                  {tableColumns.find(col => col.id === 'collaborators')?.isVisible && <th>Human Collaborators</th>}
                  {tableColumns.find(col => col.id === 'status')?.isVisible && <th>Status</th>}
                  {tableColumns.find(col => col.id === 'assignCollaborator')?.isVisible && <th>Assign Collaborator</th>}
                  {tableColumns.find(col => col.id === 'actions')?.isVisible && (
                    <th>
                      <div className={styles.settingsHeader}>
                        <button 
                          className={styles.settingsButton}
                          onClick={handleSettingsClick}
                          title="Table Settings"
                        >
                          <img src="/Assets/settings.svg" alt="Settings" />
                        </button>
                        {isSettingsMenuOpen && (
                          <div className={styles.settingsMenu} ref={settingsMenuRef}>
                            <button 
                              className={styles.settingsMenuItem}
                              onClick={() => handleSettingsAction('hideColumn')}
                            >
                              <img src="/Assets/hide.svg" alt="Hide" />
                              <span>Hide Column</span>
                            </button>
                            <button 
                              className={styles.settingsMenuItem}
                              onClick={() => handleSettingsAction('unhideColumn')}
                            >
                              <img src="/Assets/unhide.svg" alt="Unhide" />
                              <span>Unhide Column</span>
                            </button>
                            <button 
                              className={styles.settingsMenuItem}
                              onClick={resetColumnPreferences}
                            >
                              <img src="/Assets/settings.svg" alt="Reset" />
                              <span>Reset All Columns</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task._id}>
                    {tableColumns.find(col => col.id === 'tasks')?.isVisible && (
                      <td className={styles.taskName}>
                        <div className={styles.taskInfo}>
                          <h4>{task.role}</h4>
                          {/* <p>{task.primary_responsibility}</p> */}
                        </div>
                      </td>
                    )}
                    {tableColumns.find(col => col.id === 'inputNeeded')?.isVisible && (
                      <td className={styles.inputNeeded}>
                        <div className={styles.inputList}>
                          <span className={styles.inputTag}>Business Requirements</span>
                          <span className={styles.inputTag}>Target Markets</span>
                          <span className={styles.inputTag}>Industry Data</span>
                        </div>
                      </td>
                    )}
                    {tableColumns.find(col => col.id === 'expectedOutput')?.isVisible && (
                      <td className={styles.expectedOutput}>
                        <div className={styles.outputList}>
                          <span className={styles.outputTag}>{task.expected_output || 'Marketing Strategy'}</span>
                        </div>
                      </td>
                    )}
                    {tableColumns.find(col => col.id === 'deadline')?.isVisible && (
                      <td className={styles.deadline}>
                        <div className={styles.deadlineInfo}>
                          <span className={styles.deadlineDate}>{task.duration || '2-3 weeks'}</span>
                          <span className={styles.priority}>High Priority</span>
                        </div>
                      </td>
                    )}
                    {tableColumns.find(col => col.id === 'instructions')?.isVisible && (
                      <td className={styles.instructions}>
                        <div className={styles.instructionText}>
                          <p>{task.brief || 'No brief available'}</p>
                        </div>
                      </td>
                    )}
                    {tableColumns.find(col => col.id === 'collaborators')?.isVisible && (
                      <td className={styles.collaborators}>
                        <div className={styles.collaboratorList}>
                          <span className={styles.collaboratorTag}>Marketing Team</span>
                          <span className={styles.collaboratorTag}>Design Team</span>
                          <span className={styles.collaboratorTag}>Legal Team</span>
                        </div>
                      </td>
                    )}
                    {tableColumns.find(col => col.id === 'status')?.isVisible && (
                      <td className={styles.status}>
                        <span className={`${styles.statusBadge} ${styles.statusActive}`}>
                          {task.status}
                        </span>
                      </td>
                    )}
                    {tableColumns.find(col => col.id === 'assignCollaborator')?.isVisible && (
                      <td className={styles.assignCollaborator}>
                        <button className={styles.assignButton}>
                          + Assign
                        </button>
                      </td>
                    )}
                    {tableColumns.find(col => col.id === 'actions')?.isVisible && (
                      <td className={styles.actions}>
                        <div className={styles.actionButtons}>
                          <button className={styles.actionButton} title="View Details">
                            <img src="/Assets/eye.svg" alt="View" />
                          </button>
                          <button className={styles.actionButton} title="Start Task">
                            <img src="/Assets/play.svg" alt="Play" />
                          </button>
                          <div className={styles.taskMenuContainer}>
                            <button 
                              className={styles.actionButton} 
                              title="More Options"
                              onClick={() => toggleTaskMenu(task._id)}
                            >
                              <img src="/Assets/more-vertical.svg" alt="Menu" />
                            </button>
                            {isTaskMenuOpen === task._id && (
                              <div className={styles.taskMenu}>
                                <button 
                                  className={styles.taskMenuItem}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditTask(task);
                                  }}
                                >
                                  <img src="/Assets/Component 8.svg" alt="Edit" />
                                  <span>Edit Task</span>
                                </button>
                                <button 
                                  className={styles.taskMenuItem}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteTask(task._id);
                                  }}
                                >
                                  <img src="/Assets/delete.svg" alt="Delete" />
                                  <span>Delete Task</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      {/* Column Management Modal */}
      <ColumnModal
        isOpen={isColumnModalOpen}
        onClose={() => setIsColumnModalOpen(false)}
        columns={tableColumns}
        onUpdateColumns={handleUpdateColumns}
        mode={columnModalMode}
      />

      {/* Task Edit Modal */}
      {selectedTask && (
        <TaskEditModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedTask(null);
          }}
          task={selectedTask}
          onUpdate={handleUpdateTask}
        />
      )}
    </div>
  );
};

export default TaskView;
