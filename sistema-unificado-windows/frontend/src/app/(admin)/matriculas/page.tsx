'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import { Loader2, Plus, Filter, FileText } from 'lucide-react';

const statusColor: Record<string, string> = {
  PRE_MATRICULA: 'bg-slate-100 text-slate-800',
  PENDENTE_DOCUMENTOS: 'bg-yellow-100 text-yellow-800',
  ATIVA: 'bg-green-100 text-green-800',
  INATIVA: 'bg-slate-200 text-slate-700',
  CANCELADA: 'bg-red-100 text-red-800',
  EVADIDA: 'bg-red-200 text-red-900',
};

const statusLabel: Record<string, string> = {
  PRE_MATRICULA: 'Pré-matrícula',
  PENDENTE_DOCUMENTOS: 'Pendente docs',
  ATIVA: 'Ativa',
  INATIVA: 'Inativa',
  CANCELADA: 'Cancelada',
  EVADIDA: 'Evadida',
};

export default function MatriculasPage() {
  const [matriculas, setMatriculas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [summary, setSummary] = useState<any>(null);

  async function load() {
    setLoading(true);
    try {
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      const [{ data: list }, { data: s }] = await Promise.all([
        api.get('/matriculas', { params }),
        api.get('/matriculas/summary'),
      ]);
      setMatriculas(list);
      setSummary(s);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Erro ao carregar');
    } finally {
      setLoading(false);
    }
  }

  async function atualizarStatus(id: string, status: string) {
    try {
      await api.patch(`/matriculas/${id}/status`, { status });
      toast.success('Status atualizado');
      load();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Erro ao atualizar');
    }
  }

  useEffect(() => { load(); }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Matrículas</h1>
          <p className="text-sm text-slate-500">Gestão completa do ciclo de matrícula</p>
        </div>
        <button className="btn-primary flex items-center gap-2 opacity-60 cursor-not-allowed" disabled>
          <Plus size={18} /> Nova matrícula
        </button>
      </div>

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MiniKPI label="Total" value={summary.total} />
          <MiniKPI label="Ativas" value={summary.ativas} color="text-green-700" />
          <MiniKPI label="Pendentes" value={summary.pendentes} color="text-yellow-700" />
          <MiniKPI label="Evadidas" value={summary.evadidas} color="text-red-700" />
        </div>
      )}

      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Filter size={16} className="text-slate-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border rounded-lg text-sm"
          >
            <option value="">Todos os status</option>
            {Object.keys(statusLabel).map((s) => (
              <option key={s} value={s}>{statusLabel[s]}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="animate-spin" size={28} /></div>
        ) : matriculas.length === 0 ? (
          <div className="text-center py-12 text-slate-500">Nenhuma matrícula encontrada</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-slate-500 border-b">
                <tr>
                  <th className="text-left py-2">Aluno</th>
                  <th className="text-left py-2">Turma</th>
                  <th className="text-left py-2">Status</th>
                  <th className="text-left py-2">Docs</th>
                  <th className="text-left py-2">Pendências</th>
                  <th className="text-left py-2">Ações</th>
                </tr>
              </thead>
              <tbody>
                {matriculas.map((m) => {
                  const totalDocs = m.documentos?.length || 0;
                  const entregues = m.documentos?.filter((d: any) => d.entregue).length || 0;
                  return (
                    <tr key={m.id} className="border-b last:border-0 hover:bg-slate-50">
                      <td className="py-3 font-medium">{m.aluno?.nome}</td>
                      <td className="py-3 text-slate-600">{m.turma?.nome}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 text-xs rounded ${statusColor[m.status]}`}>
                          {statusLabel[m.status]}
                        </span>
                      </td>
                      <td className="py-3 text-xs">
                        <span className="inline-flex items-center gap-1">
                          <FileText size={14} /> {entregues}/{totalDocs}
                        </span>
                      </td>
                      <td className="py-3 text-xs">{m._count?.pendencias || 0}</td>
                      <td className="py-3">
                        <div className="flex gap-2">
                          {m.status !== 'ATIVA' && (
                            <button
                              onClick={() => atualizarStatus(m.id, 'ATIVA')}
                              className="text-xs text-green-700 hover:underline"
                            >Ativar</button>
                          )}
                          {m.status === 'ATIVA' && (
                            <button
                              onClick={() => atualizarStatus(m.id, 'INATIVA')}
                              className="text-xs text-slate-600 hover:underline"
                            >Inativar</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function MiniKPI({ label, value, color = 'text-slate-800' }: any) {
  return (
    <div className="card py-4">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
    </div>
  );
}
