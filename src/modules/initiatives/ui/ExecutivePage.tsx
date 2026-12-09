import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ChartCard } from '../../../components/molecules/ChartCard/ChartCard'
import { CopyTableButton } from '../../../components/molecules/CopyTableButton/CopyTableButton'
import { RequestState } from '../../../components/molecules/RequestState/RequestState'
import { StatCard } from '../../../components/molecules/StatCard/StatCard'
import type { AttentionRuleResult } from '../application/PontosDeAtencao'
import { useExecutiveView } from './hooks/useExecutiveView'
import { formatFieldValue } from './formatFieldValue'
import { rememberProject } from './lastProject'

// Visão executiva: números gerais e pontos de atenção. Clicar num indicador abre os detalhes.
export function ExecutivePage() {
  const { projectId = '' } = useParams()
  const view = useExecutiveView(projectId)
  useEffect(() => rememberProject(projectId), [projectId])
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const data = view.data
  const selectedRule: AttentionRuleResult | null =
    data?.groups.flatMap((group) => group.rules).find((rule) => `${rule.id}` === selectedKey) ?? null

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold text-[var(--text-h)]">Visão Executiva</h1>
        <p className="text-sm text-[var(--text)]">Projeto {projectId} · iniciativas abertas</p>
      </header>

      <RequestState
        loading={view.loading}
        error={view.error}
        empty={!data}
        loadingMessage="Calculando visão executiva…"
        onRetry={view.reload}
      >
        {data && (
          <div className="flex flex-col gap-4">
            {data.missingFields.length > 0 && (
              <p role="alert" className="rounded-md border border-[var(--border)] bg-[var(--code-bg)] px-3 py-2 text-sm text-[var(--text-h)]">
                Campos não encontrados no processo, então algumas regras não foram avaliadas: {data.missingFields.join('; ')}.
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Iniciativas" value={data.totalIniciativas} info="Iniciativas abertas (não fechadas)." />
              <StatCard label="Benefícios vinculados" value={data.beneficiosVinculados} info="Benefícios filhos das iniciativas abertas." />
              <StatCard
                label="Priorizadas"
                value={data.priorizadas}
                info="Iniciativas com ao menos um benefício e Score maior que zero."
              />
              <StatCard
                label="Com ponto de atenção"
                value={data.comPontoAtencao}
                info="Iniciativas com ao menos um ponto de atenção, direto ou por um benefício."
              />
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-4">
                {data.groups.map((group) => (
                  <ChartCard key={group.id} title={group.title} description={group.description}>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {group.rules.map((rule) => {
                        const key = rule.id
                        const active = selectedKey === key
                        return (
                          <button
                            key={rule.id}
                            type="button"
                            aria-pressed={active}
                            disabled={rule.missingField !== null}
                            onClick={() => setSelectedKey(active ? null : key)}
                            className={`flex flex-col items-start rounded-md border border-[var(--border)] px-4 py-3 text-left transition-colors hover:bg-[var(--code-bg)] disabled:cursor-not-allowed disabled:opacity-60 ${active ? 'bg-[var(--accent-bg)]' : 'bg-[var(--bg-elevated)]'}`}
                          >
                            <span className="text-2xl font-semibold tabular-nums text-[var(--text-h)]">
                              {rule.missingField ? '—' : rule.items.length}
                            </span>
                            <span className="text-xs text-[var(--text)]">{rule.label}</span>
                            {rule.missingField && (
                              <span className="mt-1 text-xs text-[var(--text-h)]">Campo "{rule.missingField}" não encontrado</span>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </ChartCard>
                ))}
              </div>

              <div className="min-w-0">
                {selectedRule ? (
                  <ChartCard
                    title={selectedRule.label}
                    description={`Itens de ${selectedRule.level === 'iniciativa' ? 'iniciativa' : 'benefício'} com este ponto de atenção.`}
                    actions={
                      <CopyTableButton
                        headers={['ID', 'Título', 'Estado', 'Iniciativa', 'Detalhe']}
                        rows={selectedRule.items.map((item) => [
                          String(item.id),
                          item.title,
                          item.state,
                          String(item.initiativeId),
                          item.detail,
                        ])}
                      />
                    }
                  >
                    {selectedRule.items.length === 0 ? (
                      <p className="text-sm text-[var(--text)]">Nenhum item neste ponto de atenção.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[32rem] border-collapse text-left text-sm text-[var(--text-h)]">
                          <thead>
                            <tr className="border-b border-[var(--border)] text-xs text-[var(--text)]">
                              <th className="px-2 py-2 font-medium">ID</th>
                              <th className="px-2 py-2 font-medium">Título</th>
                              <th className="px-2 py-2 font-medium">Estado</th>
                              <th className="px-2 py-2 font-medium">Iniciativa</th>
                              <th className="px-2 py-2 font-medium">Detalhe</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedRule.items.map((item) => (
                              <tr key={`${item.id}-${item.initiativeId}`} className="border-b border-[var(--border)]">
                                <td className="px-2 py-2 tabular-nums">{item.id}</td>
                                <td className="px-2 py-2">{item.title || '(sem título)'}</td>
                                <td className="px-2 py-2">{item.state}</td>
                                <td className="px-2 py-2 tabular-nums">#{item.initiativeId}</td>
                                <td className="px-2 py-2">{formatFieldValue(item.detail)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </ChartCard>
                ) : (
                  <ChartCard title="Detalhes" description="Clique em um indicador para ver os itens.">
                    <p className="text-sm text-[var(--text)]">Nenhum indicador selecionado.</p>
                  </ChartCard>
                )}
              </div>
            </div>
          </div>
        )}
      </RequestState>
    </div>
  )
}
