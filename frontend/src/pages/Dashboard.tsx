import { useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Nav } from '../components/nav/Nav'
import { Card } from '../components/card/Card'
import { Cover } from '../components/cover/Cover'
import ChatModel from '../components/model/ChatModel'
import groupIcon from '../../Assets/Group.svg'
import radixIcon from '../../Assets/radix-icons_align-baseline.svg'

type Step = 'departments' | 'agents' | 'planner'

type DepartmentData = {
  _id?: string;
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
  agents: Array<{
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
  }>;
}

function Dashboard() {
  const [step, setStep] = useState<Step>('departments')
  const [isChatModelOpen, setIsChatModelOpen] = useState(false)
  const [departments, setDepartments] = useState<DepartmentData[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  // Fetch departments on component mount
  useEffect(() => {
    fetchDepartments()
  }, [])

  const fetchDepartments = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/departments')
      if (response.ok) {
        const data = await response.json()
        setDepartments(data.data || [])
      }
    } catch (error) {
      console.error('Error fetching departments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateDepartmentClick = () => {
    setIsChatModelOpen(true)
  }

  const handleCloseChatModel = () => {
    setIsChatModelOpen(false)
  }

  const handleDepartmentCreated = (departmentData: DepartmentData) => {
    setDepartments(prev => [...prev, departmentData])
    setIsChatModelOpen(false)
  }

  const handleDepartmentClick = (department: DepartmentData) => {
    navigate(`/department/${department.task_id}`, { 
      state: { departmentData: department } 
    })
  }

  const { heading, crumbs, description, cardTitle } = useMemo(() => {
    switch (step) {
      case 'departments':
        return {
          heading: 'AI Departments',
          cardTitle: 'Marketing Department',
          crumbs: [
            { label: 'AI Departments', step: 'departments' as Step },
          ],
          description:
            'Explore departments powered by AI to streamline your workflows and boost productivity.',
        }
      case 'agents':
        return {
          heading: 'AI Agents',
          cardTitle: 'AI Agents',
          crumbs: [
            { label: 'AI Departments', step: 'departments' as Step },
            { label: 'AI Agents', step: 'agents' as Step },
          ],
          description:
            'Choose an AI agent tailored to your department’s needs to automate tasks efficiently.',
        }
      case 'planner':
        return {
          heading: 'Marketing Planner',
          cardTitle: 'Templates',
          crumbs: [
            { label: 'AI Departments', step: 'departments' as Step },
            { label: 'AI Agents', step: 'agents' as Step },
            { label: 'Marketing Planner', step: 'planner' as Step },
          ],
          description:
            'Plan, schedule, and analyze marketing campaigns with AI-assisted planning tools.',
        }
      default:
        return { heading: '', crumbs: [], description: '' }
    }
  }, [step])

  const handleCardClick = () => {
    setStep((prev) => {
      if (prev === 'departments') return 'agents'
      if (prev === 'agents') return 'planner'
      navigate('/ai-teams')
      return prev
    })
  }

  return (
    <>
      <Nav />
      <Cover onCreateDepartmentClick={handleCreateDepartmentClick} />
      <div className="text-xl font-semibold">{heading}</div>
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4" aria-label="Breadcrumb">
        {crumbs.map((c, idx) => {
          const isLast = idx === crumbs.length - 1
          return (
            <span key={c.label} className="flex items-center gap-2">
              <span
                className={!isLast ? 'cursor-pointer text-blue-600 hover:underline' : ''}
                onClick={!isLast ? () => setStep(c.step) : undefined}
                aria-current={isLast ? 'page' : undefined}
              >
                {c.label}
              </span>
              {!isLast && <span className="select-none">›</span>}
            </span>
          )
        })}
      </nav>

      {step === 'departments' ? (
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Loading departments...</p>
            </div>
          ) : departments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {departments.map((department) => (
                <Card
                  key={department.task_id}
                  title={department.department}
                  description={`${department.agents.length} AI Agents • ${department.company_size} • ${department.budget}`}
                  iconSrc={radixIcon}
                  onClick={() => handleDepartmentClick(department)}
                  departmentData={department}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No departments yet</h3>
              <p className="text-gray-500 mb-4">Create your first AI department to get started</p>
              <button
                onClick={handleCreateDepartmentClick}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Department
              </button>
            </div>
          )}
        </div>
      ) : step === 'agents' ? (
        <div className="flex flex-wrap gap-4">
          {[0, 1, 2, 3].map((i) => (
            <Card
              key={i}
              title={`${cardTitle} ${i + 1}`}
              description={description}
              iconSrc={groupIcon}
              onClick={handleCardClick}
            />
          ))}
        </div>
      ) : (
        <Card
          title={cardTitle || ''}
          description={description}
          iconSrc={groupIcon}
          onClick={handleCardClick}
        />
      )}
      <ChatModel 
        isOpen={isChatModelOpen} 
        onClose={handleCloseChatModel}
        onDepartmentCreated={handleDepartmentCreated}
      />
    </>
  )
}

export default Dashboard