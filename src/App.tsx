import './App.css'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/templates/AppShell/AppShell'
import { AzureConfigProvider } from './contexts/azure/AzureConfigProvider'
import { AllocationPage } from './pages/AllocationPage'
import { LevelsPage } from './pages/LevelsPage'
import { PeoplePage } from './pages/PeoplePage'
import { SquadsPage } from './pages/SquadsPage'
import { WorkItemsPage } from './pages/WorkItemsPage'
import { PeopleSummaryPage } from './pages/dashboard/PeopleSummaryPage'
import { PersonDashboardPage } from './pages/dashboard/PersonDashboardPage'
import { SquadDashboardPage } from './pages/dashboard/SquadDashboardPage'
import { AzureSettingsPage } from './pages/azure/AzureSettingsPage'
import { RequireAzureConfig } from './pages/azure/RequireAzureConfig'
import { AzureProjectsPage } from './pages/azure/AzureProjectsPage'
import { AzureProjectLayout } from './pages/azure/AzureProjectLayout'
import { AzureProjectPage } from './pages/azure/AzureProjectPage'
import { SprintAnalysisPage } from './pages/azure/SprintAnalysisPage'
import { InitiativesPage } from './modules/initiatives/ui/InitiativesPage'
import { ExecutivePage } from './modules/initiatives/ui/ExecutivePage'
import { ProjectPicker } from './modules/initiatives/ui/ProjectPicker'

function App() {
  return (
    <AzureConfigProvider>
      <Routes>
        <Route path="/" element={<AppShell />}>
          <Route index element={<AllocationPage />} />
          <Route path="niveis" element={<LevelsPage />} />
          <Route path="work-items" element={<WorkItemsPage />} />
          <Route path="dashboard">
            <Route index element={<Navigate to="squad" replace />} />
            <Route path="squad" element={<SquadDashboardPage />} />
            <Route path="pessoa/:personId?" element={<PersonDashboardPage />} />
            <Route path="pessoas" element={<PeopleSummaryPage />} />
          </Route>
          <Route path="pessoas" element={<PeoplePage />} />
          <Route path="squads" element={<SquadsPage />} />
          <Route path="azure">
            <Route path="configuracao" element={<AzureSettingsPage />} />
            <Route element={<RequireAzureConfig />}>
              <Route index element={<AzureProjectsPage />} />
              <Route path="visoes/iniciativas" element={<ProjectPicker view="iniciativas" title="Iniciativas × Benefícios" />} />
              <Route path="visoes/executiva" element={<ProjectPicker view="executiva" title="Visão Executiva" />} />
              <Route path=":projectId" element={<AzureProjectLayout />}>
                <Route index element={<AzureProjectPage />} />
                <Route path="iniciativas" element={<InitiativesPage />} />
                <Route path="executiva" element={<ExecutivePage />} />
                <Route path=":teamId/:iterationId" element={<SprintAnalysisPage />} />
              </Route>
            </Route>
          </Route>
        </Route>
      </Routes>
    </AzureConfigProvider>
  )
}

export default App
