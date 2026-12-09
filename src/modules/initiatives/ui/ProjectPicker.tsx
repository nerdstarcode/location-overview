import { Navigate } from 'react-router-dom'
import { AzureProjectsList } from '../../../components/organisms/AzureProjectsList/AzureProjectsList'
import { RequestState } from '../../../components/molecules/RequestState/RequestState'
import { useAzureProjects } from '../../../hooks/azure/azureQueries'
import { readLastProject } from './lastProject'

export type VisaoSlug = 'iniciativas' | 'executiva'

// Visões de Iniciativas são por projeto. Abre no último projeto usado; sem ele, mostra a lista.
export function ProjectPicker({ view, title }: { view: VisaoSlug; title: string }) {
  const projects = useAzureProjects()
  const last = readLastProject()
  const known = projects.data?.find((project) => project.name === last)

  if (known) {
    return <Navigate to={`/azure/${encodeURIComponent(known.name)}/${view}`} replace />
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <h2 className="text-base font-semibold text-[var(--text-h)]">{title} · escolha o projeto</h2>
      <RequestState
        loading={projects.loading}
        error={projects.error}
        empty={!projects.data || projects.data.length === 0}
        emptyMessage="Nenhum projeto visível para este token."
        loadingMessage="Carregando projetos…"
        onRetry={projects.reload}
      >
        <AzureProjectsList projects={projects.data ?? []} getHref={(project) => `/azure/${encodeURIComponent(project.name)}/${view}`} />
      </RequestState>
    </div>
  )
}
