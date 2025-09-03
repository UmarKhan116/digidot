import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import AIteams from './pages/AIteams'
import DepartmentDetails from './pages/DepartmentDetails'
import TaskView from './pages/TaskView'
import { Sidebar } from './components/sidebar/Sidebar'

function App() {
  return (
    <BrowserRouter>
      <div className="flex">
        <Sidebar />
        <div className="flex-1 p-8">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/ai-teams" element={<AIteams />} />
            <Route path="/department/:id" element={<DepartmentDetails />} />
            <Route path="/department/:departmentId/agents/:agentName/tasks" element={<TaskView />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  )
}

export default App