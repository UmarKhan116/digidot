import { FunctionComponent, useCallback, useState, useRef, useEffect } from 'react';
import styles from './Chat.module.css';

interface ChatModelProps {
  isOpen: boolean;
  onClose: () => void;
  onDepartmentCreated?: (departmentData: any) => void;
  onTaskCreated?: (taskData: any) => void;
  mode?: 'department' | 'task';
  departmentData?: any;
  selectedAgent?: any;
}

interface Message {
  id: string;
  text: string;
  isAI: boolean;
  timestamp: Date;
  options?: string[];
  questionField?: string;
}

interface Question {
  id: string;
  question: string;
  field: string;
  type: 'text' | 'select' | 'multiselect';
  options?: string[];
  validation?: (value: string) => boolean;
  errorMessage?: string;
}

interface ChatState {
  currentQuestionIndex: number;
  responses: Record<string, any>;
  isComplete: boolean;
  isLoading: boolean;
  mode: 'department' | 'task';
  taskCreationStep: 'ask' | 'selectAgent' | 'collectDetails' | 'complete';
  selectedAgent?: any;
  taskResponses: Record<string, any>;
  invalidAnswerCount: number;
  currentQuestion?: string;
}

// Questions schema
const QUESTIONS: Question[] = [
  {
    id: 'department',
    question: 'Welcome to AIsfy! Which department would you like to create today?',
    field: 'department',
    type: 'text',
    validation: (value: string) => value.trim().length > 0,
    errorMessage: 'Please enter a department name.'
  },
  {
    id: 'company_size',
    question: 'What is your company size?',
    field: 'company_size',
    type: 'select',
    options: [
      'Small (1-10 employees)',
      'Medium (11-50 employees)',
      'Large (51-200 employees)',
      'Enterprise (200+ employees)'
    ],
    errorMessage: 'Please select a valid company size from the options.'
  },
  {
    id: 'budget',
    question: 'What is your budget range?',
    field: 'budget',
    type: 'select',
    options: [
      '$10,000 - $50,000',
      '$50,000 - $100,000',
      '$100,000 - $500,000',
      '$500,000 - $1,000,000',
      '$1,000,000+'
    ],
    errorMessage: 'Please select a valid budget range from the options.'
  },
  {
    id: 'goal',
    question: 'What is your primary goal for this department?',
    field: 'goal',
    type: 'text',
    validation: (value: string) => value.trim().length > 10,
    errorMessage: 'Please provide a detailed goal (at least 10 characters).'
  },
  {
    id: 'attached_sops',
    question: 'Please describe any SOPs or processes you want to include (optional):',
    field: 'attached_sops',
    type: 'text',
    validation: () => true, // Optional field
    errorMessage: ''
  }
];

const ChatModel: FunctionComponent<ChatModelProps> = ({ 
  isOpen, 
  onClose, 
  onDepartmentCreated, 
  onTaskCreated,
  mode = 'department',
  departmentData,
  selectedAgent
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [chatState, setChatState] = useState<ChatState>({
    currentQuestionIndex: 0,
    responses: {},
    isComplete: false,
    isLoading: false,
    mode: mode,
    taskCreationStep: 'ask',
    taskResponses: selectedAgent ? { agent_name: selectedAgent.agent_name } : {},
    invalidAnswerCount: 0,
    currentQuestion: undefined
  });
  const [createdDepartmentData, setCreatedDepartmentData] = useState<any>(departmentData || null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Reset messages when chat is closed
  useEffect(() => {
    if (!isOpen) {
      setMessages([]);
      setChatState({
        currentQuestionIndex: 0,
        responses: {},
        isComplete: false,
        isLoading: false,
        mode: mode,
        taskCreationStep: 'ask',
        taskResponses: selectedAgent ? { agent_name: selectedAgent.agent_name } : {},
        invalidAnswerCount: 0,
        currentQuestion: undefined
      });
    }
  }, [isOpen, mode, selectedAgent]);

  // Initialize chat when opened
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      if (mode === 'department') {
        const firstQuestion = QUESTIONS[0];
        
        // Show options for select type questions as clickable buttons
        if (firstQuestion.type === 'select' && firstQuestion.options) {
          setMessages([{
            id: '1',
            text: firstQuestion.question,
            isAI: true,
            timestamp: new Date(),
            options: firstQuestion.options,
            questionField: firstQuestion.field
          }]);
        } else {
          setMessages([{
            id: '1',
            text: firstQuestion.question,
            isAI: true,
            timestamp: new Date()
          }]);
        }
      } else if (mode === 'task') {
        // Initialize task creation flow
        if (selectedAgent) {
          setMessages([{
            id: '1',
            text: `🎯 Let's create a task for ${selectedAgent.agent_name}!`,
            isAI: true,
            timestamp: new Date()
          }]);
          
          setTimeout(() => {
            addMessage('📝 What role should this agent have in the task?', true);
          }, 1000);
        } else {
          // Show agent selection if no agent pre-selected
          if (departmentData?.agents) {
            const agentNames = departmentData.agents.map((agent: any) => agent.agent_name);
            setMessages([{
              id: '1',
              text: '📋 Please select an agent to create a task for:',
              isAI: true,
              timestamp: new Date(),
              options: agentNames,
              questionField: 'agent_selection'
            }]);
            setChatState(prev => ({ ...prev, taskCreationStep: 'selectAgent' }));
          }
        }
      }
    }
  }, [isOpen, messages.length, mode, selectedAgent, departmentData]);

  const addMessage = (text: string, isAI: boolean, options?: string[], questionField?: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      isAI,
      timestamp: new Date(),
      options,
      questionField
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const validateChatAnswer = async (question: string, answer: string): Promise<boolean> => {
    try {
      const response = await fetch('http://localhost:8080/api/aisfy/validate-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: question,
          answer: answer
        })
      });

      if (!response.ok) {
        console.error('Chat validation API error:', response.status);
        return true; // Default to valid if API fails
      }

      const data = await response.json();
      
      // Check if the validation result is "valid"
      return data.data?.result?.result === 'valid';
    } catch (error) {
      console.error('Error validating chat answer:', error);
      return true; // Default to valid if validation fails
    }
  };

  const validateAnswer = (answer: string, question: Question): boolean => {
    if (question.type === 'select' && question.options) {
      return question.options.some(option => 
        option.toLowerCase() === answer.toLowerCase()
      );
    }
    if (question.validation) {
      return question.validation(answer);
    }
    return true;
  };

  const createTask = async (taskResponses: Record<string, any>) => {
    setChatState(prev => ({ ...prev, isLoading: true }));
    
    // Ensure agent_name is available
    const agentName = taskResponses.agent_name || selectedAgent?.agent_name;
    if (!agentName) {
      throw new Error('Agent name is required for task creation');
    }

    const payload = {
      agent_name: agentName,
      role: taskResponses.role,
      primary_responsibility: taskResponses.primary_responsibility,
      business_location: "UAE", // hardcoded
      target_markets: ["united states", "united kingdom", "canada"], // hardcoded
      industry: "Marketing", // hardcoded
      sub_industry: "Digital Marketing", // hardcoded
      attached_sops: createdDepartmentData?.attached_sops || "No specific SOPs provided", // from department data
      cluster: createdDepartmentData?.cluster || ["content marketing", "social media marketing", "search engine optimization", "email marketing"], // from department data
      company_size: createdDepartmentData?.company_size || "Medium (11-50 employees)", // from department data
      budget: createdDepartmentData?.budget || "$50,000 - $100,000", // from department data
      goal: createdDepartmentData?.goal || "Increase brand awareness and lead generation", // from department data
      department_id: createdDepartmentData?.task_id || createdDepartmentData?.job_id || "unknown", // from department data
      department_name: createdDepartmentData?.department || "Unknown Department", // from department data
      agent_compliance_responsibilities: [ // hardcoded
        {
          regulatory_body: "global",
          obligation: "Adherence to advertising standards and truth in advertising",
          reasoning: "Ensure all content is honest, not misleading and compliant with advertising standards in target markets."
        },
        {
          regulatory_body: "global",
          obligation: "Disclosure of sponsored content and endorsements",
          reasoning: "Properly disclose any sponsored or endorsed content to maintain transparency."
        }
      ]
    };

    console.log('Task creation payload:', payload);
    console.log('taskResponses:', taskResponses);
    console.log('selectedAgent:', selectedAgent);

    try {
      const response = await fetch('http://localhost:8080/api/aisfy/create-task', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create task');
      }

      const data = await response.json();
      
      addMessage(`✅ Task created successfully for ${taskResponses.agent_name}!`, true);
      
      // Call the onTaskCreated callback
      if (onTaskCreated) {
        onTaskCreated({
          agentName: taskResponses.agent_name,
          taskData: data
        });
      }
      
      // Update the created department data to mark this agent as having a task
      if (createdDepartmentData) {
        const updatedDepartmentData = {
          ...createdDepartmentData,
          agents: createdDepartmentData.agents.map((agent: any) => 
            agent.agent_name === taskResponses.agent_name 
              ? { ...agent, hasTask: true, taskData: data }
              : agent
          )
        };
        setCreatedDepartmentData(updatedDepartmentData);
        
        // Update parent component
        if (onDepartmentCreated) {
          onDepartmentCreated(updatedDepartmentData);
        }
      }

      if (mode === 'task' && selectedAgent) {
        // If in pure task mode (from Create Task button), close after completion
        setTimeout(() => {
          addMessage('✅ Task creation completed! You can close this window.', true);
          setChatState(prev => ({ ...prev, isComplete: true, isLoading: false }));
        }, 1500);
      } else {
        // If in mixed mode (after department creation), ask for another task
        setTimeout(() => {
          addMessage('🎯 Would you like to create another task?', true, ['Yes', 'No'], 'create_tasks');
          setChatState(prev => ({ 
            ...prev, 
            isLoading: false, 
            taskCreationStep: 'ask',
            selectedAgent: undefined,
            taskResponses: {}
          }));
        }, 1500);
      }
      
    } catch (error) {
      console.error('Error creating task:', error);
      addMessage('❌ Sorry, there was an error creating the task. Please try again.', true);
      setChatState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const createDepartment = async (responses: Record<string, any>) => {
    setChatState(prev => ({ ...prev, isLoading: true }));
    
    const payload = {
      department: responses.department,
      business_location: "UAE", // hardcoded
      target_markets: ["united states", "united kingdom", "canada"], // hardcoded
      industry: "Marketing", // hardcoded - will be available after API
      sub_industry: "Digital Marketing", // hardcoded - will be available after API
      cluster: [ // hardcoded - will be available after API
        "content marketing",
        "social media marketing", 
        "search engine optimization",
        "email marketing"
      ],
      company_size: responses.company_size,
      budget: responses.budget,
      goal: responses.goal,
      attached_sops: responses.attached_sops || "No specific SOPs provided"
    };

    try {
      const response = await fetch('http://localhost:8080/api/aisfy/create-agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create department');
      }

      const data = await response.json();
      
      addMessage('✅ Department created successfully! Your AI agents are ready.', true);
      
      // Save to database
      const departmentData = {
        ...payload,
        agents: data.data.response.result[0].data.agents,
        task_id: data.data.task_id,
        job_id: data.data.job_id
      };

      try {
        const saveResponse = await fetch('http://localhost:8080/api/departments', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(departmentData)
        });

        if (saveResponse.ok) {
          addMessage('💾 Department saved to database successfully!', true);
        } else {
          console.error('Failed to save department to database');
          addMessage('⚠️ Department created but failed to save to database.', true);
        }
      } catch (saveError) {
        console.error('Error saving department:', saveError);
        addMessage('⚠️ Department created but failed to save to database.', true);
      }
      
      // Store department data for task creation
      setCreatedDepartmentData(departmentData);
      
      // Notify parent
      if (onDepartmentCreated) {
        onDepartmentCreated(departmentData);
      }

      // Ask if they want to create tasks
      setTimeout(() => {
        addMessage('🎯 Great! Would you like to create tasks for your agents?', true, ['Yes', 'No'], 'create_tasks');
        setChatState(prev => ({ 
          ...prev, 
          isLoading: false, 
          mode: 'task', 
          taskCreationStep: 'ask' 
        }));
      }, 1500);
      
    } catch (error) {
      console.error('Error creating department:', error);
      addMessage('❌ Sorry, there was an error creating your department. Please try again.', true);
      setChatState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const processAnswer = async (answer: string) => {
    if (chatState.mode === 'department') {
      const currentQuestion = QUESTIONS[chatState.currentQuestionIndex];
      
      // First check basic validation for select questions
      if (!validateAnswer(answer, currentQuestion)) {
        if (currentQuestion.type === 'select' && currentQuestion.options) {
          addMessage(`That's not a valid option. Please choose from the options below:`, true, currentQuestion.options, currentQuestion.field);
        } else {
          addMessage(currentQuestion.errorMessage || 'Please provide a valid answer.', true);
        }
        return;
      }

      // Set loading state for AI validation
      setChatState(prev => ({ ...prev, isLoading: true }));

      // Validate with AI for text questions (skip validation for select questions as they're pre-defined)
      // Skip validation for optional questions (like attached_sops)
      if (currentQuestion.type === 'text' && currentQuestion.id !== 'attached_sops') {
        const isValidAnswer = await validateChatAnswer(currentQuestion.question, answer);
        
        if (!isValidAnswer) {
          const newInvalidCount = chatState.invalidAnswerCount + 1;
          
          setChatState(prev => ({ 
            ...prev, 
            invalidAnswerCount: newInvalidCount,
            isLoading: false
          }));

          if (newInvalidCount >= 3) {
            addMessage('❌ Too many invalid answers. Please try again later.', true);
            setTimeout(() => {
              onClose();
            }, 2000);
            return;
          }

          addMessage(`❌ That doesn't seem like a valid answer. Please try again. (${newInvalidCount}/3 attempts)`, true);
          return;
        }
      }

      // Reset invalid count on valid answer (only for non-optional questions)
      if (currentQuestion.id !== 'attached_sops') {
        setChatState(prev => ({ 
          ...prev, 
          invalidAnswerCount: 0,
          isLoading: false
        }));
      } else {
        setChatState(prev => ({ 
          ...prev, 
          isLoading: false
        }));
      }

      // Store the response
      const updatedResponses = {
        ...chatState.responses,
        [currentQuestion.field]: answer
      };

      setChatState(prev => ({
        ...prev,
        responses: updatedResponses
      }));

      // Move to next question or complete
      const nextQuestionIndex = chatState.currentQuestionIndex + 1;
      
      if (nextQuestionIndex < QUESTIONS.length) {
        // Ask next question
        setChatState(prev => ({
          ...prev,
          currentQuestionIndex: nextQuestionIndex
        }));
        
        setTimeout(() => {
          const nextQuestion = QUESTIONS[nextQuestionIndex];
          
          // Show options for select type questions as clickable buttons
          if (nextQuestion.type === 'select' && nextQuestion.options) {
            addMessage(nextQuestion.question, true, nextQuestion.options, nextQuestion.field);
          } else {
            addMessage(nextQuestion.question, true);
          }
        }, 1000);
      } else {
        // All questions answered, create department
        addMessage('Thank you! Creating your department now...', true);
        await createDepartment(updatedResponses);
      }
    } else if (chatState.mode === 'task') {
      await processTaskAnswer(answer);
    }
  };

  const processTaskAnswer = async (answer: string) => {
    // If we have a pre-selected agent, skip the selection step
    if (selectedAgent && chatState.taskCreationStep === 'ask') {
      setChatState(prev => ({ 
        ...prev, 
        taskCreationStep: 'collectDetails'
      }));
      
      if (!chatState.taskResponses.role) {
        // Collecting role - validate with AI
        setChatState(prev => ({ ...prev, isLoading: true }));
        
        const isValidAnswer = await validateChatAnswer('📝 What role should this agent have in the task?', answer);
        
        if (!isValidAnswer) {
          const newInvalidCount = chatState.invalidAnswerCount + 1;
          
          setChatState(prev => ({ 
            ...prev, 
            invalidAnswerCount: newInvalidCount,
            isLoading: false
          }));

          if (newInvalidCount >= 3) {
            addMessage('❌ Too many invalid answers. Please try again later.', true);
            setTimeout(() => {
              onClose();
            }, 2000);
            return;
          }

          addMessage(`❌ That doesn't seem like a valid role. Please try again. (${newInvalidCount}/3 attempts)`, true);
          return;
        }

        // Reset invalid count and continue
        setChatState(prev => ({ 
          ...prev, 
          invalidAnswerCount: 0,
          isLoading: false,
          taskResponses: { 
            ...prev.taskResponses, 
            agent_name: selectedAgent.agent_name, // Ensure agent_name is set
            role: answer 
          }
        }));
        
        setTimeout(() => {
          addMessage('📋 What will be the primary responsibility for this agent in the task?', true);
        }, 1000);
      } else {
        // Collecting primary responsibility - validate with AI
        setChatState(prev => ({ ...prev, isLoading: true }));
        
        const isValidAnswer = await validateChatAnswer('📋 What will be the primary responsibility for this agent in the task?', answer);
        
        if (!isValidAnswer) {
          const newInvalidCount = chatState.invalidAnswerCount + 1;
          
          setChatState(prev => ({ 
            ...prev, 
            invalidAnswerCount: newInvalidCount,
            isLoading: false
          }));

          if (newInvalidCount >= 3) {
            addMessage('❌ Too many invalid answers. Please try again later.', true);
            setTimeout(() => {
              onClose();
            }, 2000);
            return;
          }

          addMessage(`❌ That doesn't seem like a valid responsibility. Please try again. (${newInvalidCount}/3 attempts)`, true);
          return;
        }

        // Ready to create task
        const updatedTaskResponses = { 
          ...chatState.taskResponses, 
          agent_name: selectedAgent.agent_name, // Ensure agent_name is set
          primary_responsibility: answer 
        };
        
        setChatState(prev => ({ 
          ...prev, 
          taskResponses: updatedTaskResponses,
          invalidAnswerCount: 0,
          isLoading: false
        }));
        
        addMessage('🔄 Creating task...', true);
        await createTask(updatedTaskResponses);
      }
      return;
    }

    if (chatState.taskCreationStep === 'ask') {
      if (answer.toLowerCase() === 'yes' || answer.toLowerCase() === 'y') {
        // Show agent list
        if (createdDepartmentData?.agents) {
          const agentNames = createdDepartmentData.agents.map((agent: any) => agent.agent_name);
          addMessage('📋 Please select an agent to create a task for:', true, agentNames, 'agent_selection');
          setChatState(prev => ({ ...prev, taskCreationStep: 'selectAgent' }));
        }
      } else if (answer.toLowerCase() === 'no' || answer.toLowerCase() === 'n') {
        addMessage('✅ All done! Your department has been created successfully.', true);
        setChatState(prev => ({ ...prev, isComplete: true }));
      } else {
        addMessage('Please select "Yes" or "No".', true, ['Yes', 'No'], 'create_tasks');
      }
    } else if (chatState.taskCreationStep === 'selectAgent') {
      // Find the agent by name
      const selectedAgent = createdDepartmentData.agents.find((agent: any) => agent.agent_name === answer);
      if (selectedAgent) {
        setChatState(prev => ({ 
          ...prev, 
          selectedAgent,
          taskCreationStep: 'collectDetails',
          taskResponses: { agent_name: selectedAgent.agent_name }
        }));
        
        setTimeout(() => {
          addMessage(`✅ Selected: ${selectedAgent.agent_name}`, true);
          setTimeout(() => {
            addMessage('📝 What role should this agent have in the task?', true);
          }, 500);
        }, 500);
      } else {
        addMessage('Please select a valid agent from the options.', true);
      }
    } else if (chatState.taskCreationStep === 'collectDetails') {
      if (!chatState.taskResponses.role) {
        // Collecting role - validate with AI
        setChatState(prev => ({ ...prev, isLoading: true }));
        
        const isValidAnswer = await validateChatAnswer('📝 What role should this agent have in the task?', answer);
        
        if (!isValidAnswer) {
          const newInvalidCount = chatState.invalidAnswerCount + 1;
          
          setChatState(prev => ({ 
            ...prev, 
            invalidAnswerCount: newInvalidCount,
            isLoading: false
          }));

          if (newInvalidCount >= 3) {
            addMessage('❌ Too many invalid answers. Please try again later.', true);
            setTimeout(() => {
              onClose();
            }, 2000);
            return;
          }

          addMessage(`❌ That doesn't seem like a valid role. Please try again. (${newInvalidCount}/3 attempts)`, true);
          return;
        }

        setChatState(prev => ({ 
          ...prev, 
          taskResponses: { ...prev.taskResponses, role: answer },
          invalidAnswerCount: 0,
          isLoading: false
        }));
        
        setTimeout(() => {
          addMessage('📋 What will be the primary responsibility for this agent in the task?', true);
        }, 1000);
      } else {
        // Collecting primary responsibility - validate with AI
        setChatState(prev => ({ ...prev, isLoading: true }));
        
        const isValidAnswer = await validateChatAnswer('📋 What will be the primary responsibility for this agent in the task?', answer);
        
        if (!isValidAnswer) {
          const newInvalidCount = chatState.invalidAnswerCount + 1;
          
          setChatState(prev => ({ 
            ...prev, 
            invalidAnswerCount: newInvalidCount,
            isLoading: false
          }));

          if (newInvalidCount >= 3) {
            addMessage('❌ Too many invalid answers. Please try again later.', true);
            setTimeout(() => {
              onClose();
            }, 2000);
            return;
          }

          addMessage(`❌ That doesn't seem like a valid responsibility. Please try again. (${newInvalidCount}/3 attempts)`, true);
          return;
        }

        // Ready to create task
        const updatedTaskResponses = { 
          ...chatState.taskResponses, 
          primary_responsibility: answer 
        };
        
        setChatState(prev => ({ 
          ...prev, 
          taskResponses: updatedTaskResponses,
          invalidAnswerCount: 0,
          isLoading: false
        }));
        
        addMessage('🔄 Creating task...', true);
        await createTask(updatedTaskResponses);
      }
    }
  };
  
  const onSendIconClick = useCallback(() => {
    if (inputValue.trim() && !chatState.isLoading && !chatState.isComplete) {
      const answer = inputValue.trim();
      
      // Add user message
      addMessage(answer, false);
      setInputValue('');
      
      // Process the answer
      processAnswer(answer);
    }
  }, [inputValue, chatState, processAnswer]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendIconClick();
    }
  };

  const handleOptionClick = (option: string) => {
    // Add user message showing the selected option
    addMessage(option, false);
    
    // Process the answer
    processAnswer(option);
  };

  if (!isOpen) return null;
  
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.departmentName} onClick={(e) => e.stopPropagation()}>
        <div className={styles.departmentNameChild} />
        <div className={styles.departmentNameInner}>
          <div className={styles.createTasksParent}>
            <div className={styles.createTasks}>
              {mode === 'department' ? 'Create Department' : 'Create Task'}
            </div>
            <img className={styles.xIcon} alt="Close" src="/Assets/x.svg" onClick={onClose} />
          </div>
        </div>
        <div className={styles.frameDiv}>
          <div className={styles.instanceParent}>
            {messages.map((message) => (
              <div
                key={message.id}
                className={`${styles.messageContainer} ${message.isAI ? styles.aiMessage : styles.userMessage}`}
              >
                <div className={`${styles.messageBubble} ${message.isAI ? styles.aiBubble : styles.userBubble}`}>
                  <div className={styles.messageText}>{message.text}</div>
                  {message.options && message.questionField && (
                    <div className={styles.optionsContainer}>
                      {message.options.map((option, index) => (
                        <button
                          key={index}
                          className={styles.optionButton}
                          onClick={() => handleOptionClick(option)}
                          disabled={chatState.isLoading}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
        <div className={styles.frameParent}>
          <div className={styles.frameWrapper}>
            <div className={styles.frameContainer}>
              <div className={styles.component111Wrapper}>
                <div className={styles.component111}>
                  <input
                    type="text"
                    className={styles.chatInput}
                    placeholder={
                      chatState.isLoading 
                        ? "Processing..." 
                        : chatState.isComplete 
                          ? "Chat completed" 
                          : "Type your answer..."
                    }
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={chatState.isLoading || chatState.isComplete}
                  />
                  <img 
                    className={styles.sendIcon} 
                    alt="Send" 
                    src="/Assets/send.svg" 
                    onClick={onSendIconClick}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className={styles.frameWrapper1}>
            <div className={styles.frameGroup}>
              <div className={styles.paperclipParent}>
                <img className={styles.paperclipIcon} alt="Attach" src="/Assets/paperclip.svg" />
                <div className={styles.attachSops}>Attach SOPs</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatModel;
                    										