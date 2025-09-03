import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ChatModel from '../components/model/ChatModel';
import styles from './DepartmentDetails.module.css';

type Agent = {
  agent_name: string;
  role: string;
  primary_responsibility: string;
  tool_access: string[];
  collaborates_with: string[];
  KPIs: string[];
  compliance_responsibilities: Array<{
    regulatory_body: string;
    obligation: string;
    reasoning: string;
  }>;
  hasTask?: boolean;
  taskData?: any;
};

type DepartmentData = {
  department: string;
  business_location: string;
  target_markets: string[];
  industry: string;
  sub_industry: string;
  cluster: string[];
  company_size: string;
  budget: string;
  goal: string;
  attached_sops?: string;
  task_id: string;
  job_id: string;
  agents: Agent[];
};

const DepartmentDetails: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const departmentData = location.state?.departmentData as DepartmentData;
  const [isChatModelOpen, setIsChatModelOpen] = useState(false);
  const [isDepartmentChatOpen, setIsDepartmentChatOpen] = useState(false);
  const [selectedAgentForTask, setSelectedAgentForTask] = useState<Agent | null>(null);
  const [updatedDepartmentData, setUpdatedDepartmentData] = useState(departmentData);
  const [agentsWithTasks, setAgentsWithTasks] = useState<Set<string>>(new Set());

  // Initialize agents with tasks on component mount
  useEffect(() => {
    const fetchAgentsWithTasks = async () => {
      try {
        const tasksResponse = await fetch(`http://localhost:8080/api/tasks/department/${departmentData?.task_id || departmentData?.job_id || 'unknown'}`);
        if (tasksResponse.ok) {
          const tasks = await tasksResponse.json();
          const agentNamesWithTasks = new Set<string>(tasks.map((task: any) => task.agent_name as string));
          setAgentsWithTasks(agentNamesWithTasks);
        }
      } catch (error) {
        console.error('Error fetching tasks for department:', error);
      }
    };

    if (departmentData) {
      fetchAgentsWithTasks();
    }
  }, [departmentData]);

  if (!departmentData) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <h2>No Department Data Found</h2>
          <p>Please go back and select a department.</p>
          <button onClick={() => navigate('/')} className={styles.backButton}>
            Go Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleCreateTask = (agent: Agent) => {
    setSelectedAgentForTask(agent);
    setIsChatModelOpen(true);
  };

  const saveDepartment = () => {
    setIsDepartmentChatOpen(true);
  };

  const handleTaskCreated = (taskData: any) => {
    // Update the department data to mark this agent as having a task
    const updated = {
      ...updatedDepartmentData,
      agents: updatedDepartmentData.agents.map((agent: Agent) => 
        agent.agent_name === taskData.agentName 
          ? { ...agent, hasTask: true, taskData: taskData.taskData }
          : agent
      )
    };
    setUpdatedDepartmentData(updated);
    
    // Add agent to the set of agents with tasks
    setAgentsWithTasks(prev => new Set([...prev, taskData.agentName]));
    
    setIsChatModelOpen(false);
    setSelectedAgentForTask(null);
  };

  const handleDepartmentCreated = (departmentData: any) => {
    // Update the current department data with the new data
    setUpdatedDepartmentData(departmentData);
    setIsDepartmentChatOpen(false);
  };

  // const refreshTasksState = async () => {
  //   try {
  //     const tasksResponse = await fetch(`http://localhost:8080/api/tasks/department/${departmentData?.task_id || departmentData?.job_id || 'unknown'}`);
  //     if (tasksResponse.ok) {
  //       const tasks = await tasksResponse.json();
  //       const agentNamesWithTasks = new Set<string>(tasks.map((task: any) => task.agent_name as string));
  //       setAgentsWithTasks(agentNamesWithTasks);
  //     }
  //   } catch (error) {
  //     console.error('Error refreshing tasks state:', error);
  //   }
  // };

  // const saveDepartment = async () => {
  //   try {
  //     const response = await fetch('http://localhost:8080/api/departments', {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify(updatedDepartmentData)
  //     });

  //     if (response.ok) {
  //       alert('Department saved successfully!');
  //     } else {
  //       alert('Failed to save department. Please try again.');
  //     }
  //   } catch (error) {
  //     console.error('Error saving department:', error);
  //     alert('Error saving department. Please try again.');
  //   }
  // };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          ← Back
        </button>
        <h1 className={styles.title}>{updatedDepartmentData.department} Department</h1>
        <button onClick={saveDepartment} className={styles.saveButton}>
          Create Department
        </button>
      </div>


      <div className={styles.agentsSection}>
        {/* <div className={styles.sectionHeader}>
          <h2>AI Agents ({updatedDepartmentData.agents.length})</h2>
          <button 
            className={styles.refreshButton}
            onClick={refreshTasksState}
            title="Refresh tasks state"
          >
            🔄 Refresh Tasks
          </button>
        </div> */}
        <div className={styles.tableContainer}>
          <table className={styles.agentsTable}>
            <thead>
              <tr>
                <th>Agent Name</th>
                <th>Role</th>
                <th>Primary Responsibility</th>
                <th>Tool Access</th>
                <th>Collaborate with AI agents</th>
                <th>KPIs</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {updatedDepartmentData.agents.map((agent, index) => (
                <tr key={index}>
                  <td className={styles.agentName}>{agent.agent_name}</td>
                  <td className={styles.role}>{agent.role}</td>
                  <td className={styles.responsibility}>{agent.primary_responsibility}</td>
                  <td className={styles.toolAccess}>
                    <div className={styles.toolList}>
                      {agent.tool_access.map((tool, toolIndex) => (
                        <span key={toolIndex} className={styles.toolTag}>
                          {tool}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className={styles.collaboratesWith}>
                    <div className={styles.toolList}>
                      {agent.collaborates_with.map((collaborator, collabIndex) => (
                        <span key={collabIndex} className={styles.collaboratorTag}>
                          {collaborator}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className={styles.kpis}>
                    <div className={styles.toolList}>
                      {agent.KPIs.map((kpi, kpiIndex) => (
                        <span key={kpiIndex} className={styles.kpiTag}>
                          {kpi}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className={styles.actions}>
                    {agentsWithTasks.has(agent.agent_name) ? (
                      <button 
                        className={styles.viewTaskButton}
                        onClick={() => navigate(`/department/${updatedDepartmentData.department}/agents/${agent.agent_name}/tasks`)}
                      >
                        View Task
                      </button>
                    ) : (
                      <button 
                        className={styles.createTaskButton}
                        onClick={() => handleCreateTask(agent)}
                      >
                        Create Task
                      </button>
                    )}
                    <button className={styles.menuButton}>
                      <img src="/Assets/more-vertical.svg" alt="Menu" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ChatModel
        isOpen={isChatModelOpen}
        onClose={() => {
          setIsChatModelOpen(false);
          setSelectedAgentForTask(null);
        }}
        onTaskCreated={handleTaskCreated}
        mode="task"
        departmentData={updatedDepartmentData}
        selectedAgent={selectedAgentForTask}
      />

      <ChatModel
        isOpen={isDepartmentChatOpen}
        onClose={() => setIsDepartmentChatOpen(false)}
        onDepartmentCreated={handleDepartmentCreated}
        mode="department"
      />
    </div>
  );
};

export default DepartmentDetails;
