'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  Users, GraduationCap, AlertTriangle, CheckCircle2,
  TrendingUp, Loader2, Clock, Flame,
} from 'lucide-react';

interface Overview {
  environment: string;
  indicadores: {
    alunosAtivos: number;
    colaboradoresAtivos: number;
    matriculas: { total: number; ativas: number; pendentes: number; evadidas: number };
    frequencia: { presencasHoje: number; faltasHoje: number; atrasosHoje: number; taxaPresenca: number };
    pendencias: { abertas: number; andamento: number; resolvidasHoje: number; criticas: number };
  };
  filaPendencias: any[];
  alertas: any[];
}

const prioridadeColor: Record<string, string> = {
  CRITICA: 'bg-red-100 text-red-800 border-red-300',
  ALTA: 'bg-orange-100 text-orange-800 border-orange-300',
  MEDIA: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  BAIXA: 'bg-slate-100 text-slate-700 border-slate-300',
};

export default function DashboardPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState<any>({ polos: [], projetos: [], estados: [] });
  const [selectedEstado, setSelectedEstado] = useState('');
  const [selectedPolo, setSelectedPolo] = useState('');
  const [selectedProjeto, setSelectedProjeto] = useState('');

  async function load() {
    setLoading(true);
    try {
      const params: any = {};
      if (selectedEstado) params.estado = selectedEstado;
      if (selectedPolo) params.poloId = selectedPolo;
      if (selectedProjeto) params.projetoId = selectedProjeto;
      const [{ data: overview }, { data: f }] = await Promise.all([
        api.get('/dashboard', { params }),
        api.get('/dashboard/filtros'),
      ]);
      setData(overview);
      setFiltros(f);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [selectedEstado, selectedPolo, selectedProjeto]);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  const { indicadores, filaPendencias, alertas } = data;

  return (
    <div className="space-y-6">
      {/* Filtros globais */}
      <div className="card">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[150px]">
            <label className="block text-xs font-medium text-slate-600 mb-1">Estado</label>
            <select
              value={selectedEstado} onChange={(e) => setSelectedEstado(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="">Todos</option>
              {filtros.estados.map((uf: string) => <option key={uf} value={uf}>{uf}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-slate-600 mb-1">Polo</label>
            <select
              value={selectedPolo} onChange={(e) => setSelectedPolo(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="">Todos</option>
              {filtros.polos.map((p: any) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-slate-600 mb-1">Projeto</label>
            <select
              value={selectedProjeto} onChange={(e) => setSelectedProjeto(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            >
              <option value="">Todos</option>
              {filtros.projetos.map((p: any) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
          </div>
          {(selectedEstado || selectedPolo || selectedProjeto) && (
            <button
              onClick={() => { setSelectedEstado(''); setSelectedPolo(''); setSelectedProjeto(''); }}
              className="px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
            >Limpar</button>
          )}
        </div>
      </div>

      {/* Cards de indicadores */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI icon={Users} label="Alunos ativos" value={indicadores.alunosAtivos} color="#3b82f6" />
        <KPI icon={GraduationCap} label="Matrículas ativas" value={indicadores.matriculas.ativas}
             sub={`${indicadores.matriculas.pendentes} pendentes`} color="#10b981" />
        <KPI icon={TrendingUp} label="Taxa de presença" value={`${indicadores.frequencia.taxaPresenca}%`}
             sub={`${indicadores.frequencia.presencasHoje} presenças hoje`} color="#f59e0b" />
        <KPI icon={AlertTriangle} label="Pendências abertas" value={indicadores.pendencias.abertas}
             sub={`${indicadores.pendencias.criticas} críticas`} color="#ef4444" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Alertas críticos */}
        <div className="card lg:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <Flame className="text-red-600" size={20} />
            <h2 className="font-semibold text-lg">Alertas críticos</h2>
          </div>
          {alertas.length === 0 ? (
            <p className="text-sm text-slate-500">Nenhum alerta crítico 🎉</p>
          ) : (
            <div className="space-y-2">
              {alertas.map((a: any) => (
                <div key={a.id} className={`p-3 border rounded-lg ${prioridadeColor[a.prioridade]}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-medium text-sm">{a.titulo}</div>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-white/50">{a.prioridade}</span>
                  </div>
                  {a.descricao && <p className="text-xs mt-1 opacity-80">{a.descricao}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Fila de pendências */}
        <div className="card lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={20} />
            <h2 className="font-semibold text-lg">Fila de pendências</h2>
            <span className="text-sm text-slate-500">({filaPendencias.length})</span>
          </div>
          {filaPendencias.length === 0 ? (
            <div className="text-sm text-slate-500 flex items-center gap-2">
              <CheckCircle2 className="text-green-600" size={18} />
              Nenhuma pendência aberta
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs uppercase text-slate-500 border-b">
                  <tr>
                    <th className="text-left py-2">Título</th>
                    <th className="text-left py-2">Módulo</th>
                    <th className="text-left py-2">Prioridade</th>
                    <th className="text-left py-2">Responsável</th>
                  </tr>
                </thead>
                <tbody>
                  {filaPendencias.slice(0, 15).map((p: any) => (
                    <tr key={p.id} className="border-b last:border-0 hover:bg-slate-50">
                      <td className="py-3 pr-3 font-medium">{p.titulo}</td>
                      <td className="py-3 pr-3 text-slate-600">{p.modulo}</td>
                      <td className="py-3 pr-3">
                        <span className={`px-2 py-0.5 text-xs rounded border ${prioridadeColor[p.prioridade]}`}>
                          {p.prioridade}
                        </span>
                      </td>
                      <td className="py-3 text-slate-600 text-xs">
                        {p.responsavel?.nome || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KPI({ icon: Icon, label, value, sub, color }: any) {
  return (
    <div className="card">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-lg" style={{ backgroundColor: `${color}20`, color }}>
          <Icon size={22} />
        </div>
        <div className="min-w-0">
          <div className="text-xs text-slate-500">{label}</div>
          <div className="text-2xl font-bold leading-tight">{value}</div>
          {sub && <div className="text-xs text-slate-500 mt-0.5">{sub}</div>}
        </div>
      </div>
    </div>
  );
}
