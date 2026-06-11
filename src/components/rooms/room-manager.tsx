'use client'

import { useState } from 'react'
import type { Room } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { Plus, Pencil, Trash2, Building2, Users, X } from 'lucide-react'

interface Props {
  rooms: Room[]
}

const EMPTY_FORM = {
  nome: '',
  capacidade: '',
  descricao: '',
  recursos: [] as string[],
  status: 'ativo' as 'ativo' | 'inativo',
}

export function RoomManager({ rooms }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Room | null>(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [recursoInput, setRecursoInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Room | null>(null)

  function openCreate() {
    setEditing(null)
    setForm({ ...EMPTY_FORM })
    setRecursoInput('')
    setOpen(true)
  }

  function openEdit(room: Room) {
    setEditing(room)
    setForm({
      nome: room.nome,
      capacidade: String(room.capacidade),
      descricao: room.descricao ?? '',
      recursos: [...room.recursos],
      status: room.status,
    })
    setRecursoInput('')
    setOpen(true)
  }

  function addRecurso() {
    const v = recursoInput.trim()
    if (!v || form.recursos.includes(v)) return
    setForm(f => ({ ...f, recursos: [...f.recursos, v] }))
    setRecursoInput('')
  }

  function removeRecurso(r: string) {
    setForm(f => ({ ...f, recursos: f.recursos.filter(x => x !== r) }))
  }

  async function handleSave() {
    if (!form.nome || !form.capacidade) {
      toast.error('Preencha nome e capacidade')
      return
    }
    setLoading(true)
    const supabase = createClient()
    const payload = {
      nome: form.nome,
      capacidade: Number(form.capacidade),
      descricao: form.descricao || null,
      recursos: form.recursos,
      status: form.status,
    }

    const { error } = editing
      ? await supabase.from('salas').update(payload).eq('id', editing.id)
      : await supabase.from('salas').insert(payload)

    if (error) {
      toast.error('Erro ao salvar sala')
    } else {
      toast.success(editing ? 'Sala atualizada' : 'Sala criada')
      setOpen(false)
      router.refresh()
    }
    setLoading(false)
  }

  async function handleDelete(room: Room) {
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.from('salas').delete().eq('id', room.id)
    if (error) {
      toast.error('Erro ao excluir sala')
    } else {
      toast.success('Sala excluída')
      setDeleteTarget(null)
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700" size="sm">
          <Plus className="w-4 h-4 mr-1.5" />
          Nova Sala
        </Button>
      </div>

      {rooms.length === 0 ? (
        <Card className="border-slate-200/60 shadow-sm">
          <CardContent className="py-16 text-center">
            <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">Nenhuma sala cadastrada</p>
            <Button onClick={openCreate} variant="link" className="text-blue-600 mt-2">
              Cadastrar primeira sala
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {rooms.map(room => (
            <Card key={room.id} className="border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="pt-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-blue-600" />
                  </div>
                  <Badge
                    variant="outline"
                    className={room.status === 'ativo'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 text-xs'
                      : 'bg-slate-100 text-slate-500 border-slate-200 text-xs'
                    }
                  >
                    {room.status === 'ativo' ? 'Ativa' : 'Inativa'}
                  </Badge>
                </div>

                <h3 className="font-semibold text-slate-800 mb-1">{room.nome}</h3>
                <div className="flex items-center gap-1 text-sm text-slate-500 mb-2">
                  <Users className="w-3.5 h-3.5" />
                  <span>Até {room.capacidade} pessoas</span>
                </div>

                {room.descricao && (
                  <p className="text-xs text-slate-500 mb-3 line-clamp-2">{room.descricao}</p>
                )}

                {room.recursos.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {room.recursos.slice(0, 4).map(r => (
                      <span key={r} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{r}</span>
                    ))}
                    {room.recursos.length > 4 && (
                      <span className="text-xs text-slate-400">+{room.recursos.length - 4}</span>
                    )}
                  </div>
                )}

                <div className="flex gap-2 pt-3 border-t border-slate-100">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(room)}
                    className="flex-1 h-8 text-xs border-slate-200"
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteTarget(room)}
                    className="h-8 text-xs text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar Sala' : 'Nova Sala'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Nome da sala *</Label>
              <Input value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} placeholder="Ex: Sala de Reuniões A" />
            </div>
            <div className="space-y-1.5">
              <Label>Capacidade (pessoas) *</Label>
              <Input type="number" min={1} value={form.capacidade} onChange={e => setForm(f => ({ ...f, capacidade: e.target.value }))} placeholder="Ex: 12" />
            </div>
            <div className="space-y-1.5">
              <Label>Descrição</Label>
              <textarea
                value={form.descricao}
                onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))}
                className="w-full min-h-[80px] text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Descreva a sala..."
              />
            </div>
            <div className="space-y-1.5">
              <Label>Recursos disponíveis</Label>
              <div className="flex gap-2">
                <Input
                  value={recursoInput}
                  onChange={e => setRecursoInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addRecurso())}
                  placeholder="Ex: Projetor"
                  className="flex-1"
                />
                <Button type="button" onClick={addRecurso} variant="outline" size="sm">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {form.recursos.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {form.recursos.map(r => (
                    <span key={r} className="flex items-center gap-1 text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">
                      {r}
                      <button onClick={() => removeRecurso(r)} className="hover:text-red-500">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.status === 'ativo'}
                onCheckedChange={v => setForm(f => ({ ...f, status: v ? 'ativo' : 'inativo' }))}
              />
              <Label className="text-sm">Sala ativa</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={loading} className="bg-blue-600 hover:bg-blue-700">
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Excluir sala</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            Tem certeza que deseja excluir <strong>{deleteTarget?.nome}</strong>? Esta ação não pode ser desfeita.
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancelar</Button>
            <Button
              variant="destructive"
              disabled={loading}
              onClick={() => deleteTarget && handleDelete(deleteTarget)}
            >
              {loading ? 'Excluindo...' : 'Excluir'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
