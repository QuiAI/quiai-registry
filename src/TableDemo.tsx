import * as React from 'react'
import type { ColumnDef, RowSelectionState } from '@tanstack/react-table'
import { Ellipsis, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { dataTableFeatures, DataTable } from '@registry/react/blocks/data-table'
import { TableToolbar } from '@registry/react/blocks/table-toolbar'
import { ColumnSettings } from '@registry/react/blocks/column-settings'
import { FormDialog } from '@registry/react/blocks/form-dialog'
import { ConfirmAction } from '@registry/react/ui/confirm-action'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuContent,
} from '@/components/ui/dropdown-menu'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'

const avatars = [
  'bg-blue-100 text-blue-700 dark:bg-blue-400/20 dark:text-blue-300',
  'bg-violet-100 text-violet-700 dark:bg-violet-400/20 dark:text-violet-300',
  'bg-orange-100 text-orange-700 dark:bg-orange-400/20 dark:text-orange-300',
  'bg-teal-100 text-teal-700 dark:bg-teal-400/20 dark:text-teal-300',
  'bg-pink-100 text-pink-700 dark:bg-pink-400/20 dark:text-pink-300',
]
const statuses = {
  正常: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  待激活: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  已停用: 'bg-slate-500/10 text-slate-600 dark:text-slate-400',
}
const roles = ['管理员', '编辑者', '查看者']
interface Member {
  id: string
  name: string
  email: string
  role: string
  status: keyof typeof statuses
  joined: string
  color: number
}

const sampleRows: [string, string, string, Member['status'], string][] = [
  ['陈思远', 'siyuan.chen', '管理员', '正常', '2026-12-18'],
  ['林知夏', 'zhixia.lin', '编辑者', '正常', '2026-12-16'],
  ['周明哲', 'mingzhe.zhou', '查看者', '待激活', '2026-12-15'],
  ['许清禾', 'qinghe.xu', '编辑者', '正常', '2026-12-12'],
  ['沈亦辰', 'yichen.shen', '查看者', '已停用', '2026-12-09'],
  ['杨舒涵', 'shuhan.yang', '编辑者', '正常', '2026-12-06'],
  ['刘子恒', 'ziheng.liu', '管理员', '正常', '2026-12-03'],
  ['方若宁', 'ruoning.fang', '查看者', '待激活', '2026-11-29'],
  ['陆景川', 'jingchuan.lu', '编辑者', '正常', '2026-11-27'],
  ['钟语桐', 'yutong.zhong', '查看者', '正常', '2026-11-24'],
  ['张晨曦', 'chenxi.zhang', '编辑者', '正常', '2026-11-20'],
  ['唐嘉言', 'jiayan.tang', '查看者', '正常', '2026-11-17'],
]
const seed: Member[] = sampleRows.map(([name, account, role, status, joined], index) => ({
  id: String(index + 1),
  name,
  email: account + '@quiai.cn',
  role,
  status,
  joined,
  color: index % avatars.length,
}))

function Identity({ member }: { member: Member }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden
        className={cn(
          'grid size-9 shrink-0 place-items-center rounded-full text-sm font-medium',
          avatars[member.color],
        )}
      >
        {Array.from(member.name)[0]}
      </span>
      <div className="min-w-0 max-w-56 text-sm">
        <div className="truncate font-medium" title={member.name}>
          {member.name}
        </div>
        <div className="mt-0.5 truncate text-xs text-muted-foreground" title={member.email}>
          {member.email}
        </div>
      </div>
    </div>
  )
}

const defaults = [
  { id: 'name', label: '成员', visible: true },
  { id: 'role', label: '角色', visible: true },
  { id: 'status', label: '状态', visible: true },
  { id: 'joined', label: '加入日期', visible: true },
]

const memberColumns: Record<string, ColumnDef<typeof dataTableFeatures, Member>> = {
  name: {
    accessorKey: 'name',
    header: '成员',
    cell: ({ row }) => (
      <div className="min-w-44">
        <Identity member={row.original} />
      </div>
    ),
  },
  role: {
    accessorKey: 'role',
    header: '角色',
    cell: ({ row }) => <span className="whitespace-nowrap">{row.original.role}</span>,
  },
  status: {
    accessorKey: 'status',
    header: '状态',
    cell: ({ row }) => (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap',
          statuses[row.original.status],
        )}
      >
        <span className="size-1.5 rounded-full bg-current" />
        {row.original.status}
      </span>
    ),
  },
  joined: {
    accessorKey: 'joined',
    header: '加入日期',
    cell: ({ row }) => (
      <time className="whitespace-nowrap text-muted-foreground tabular-nums">
        {row.original.joined}
      </time>
    ),
  },
}

function exportCsv(members: Member[]) {
  const rows = members.map(({ name, email, role, status, joined }) =>
    [name, email, role, status, joined]
      .map((value) => {
        const safe = /^[=+@-]/.test(value) ? "'" + value : value
        return '"' + safe.replaceAll('"', '""') + '"'
      })
      .join(','),
  )
  const file = new Blob(['\uFEFF成员,邮箱,角色,状态,加入日期\r\n', rows.join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = '成员列表.csv'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

const fieldStyle =
  'mt-1.5 h-9 w-full rounded-md border bg-background px-3 shadow-xs outline-none focus:ring-2 focus:ring-ring/50'

function MemberActions({
  member,
  edit,
  remove,
}: {
  member: Member
  edit: () => void
  remove: () => void
}) {
  const item =
    'flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent'
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-8"
            aria-label={member.name + '的操作'}
          >
            <Ellipsis className="size-5" />
          </Button>
        }
      />
      <DropdownMenuContent
        align="end"
        sideOffset={4}
        className="z-50 min-w-32 rounded-md border bg-popover p-1 text-popover-foreground shadow-lg"
      >
        <DropdownMenuItem className={item} onClick={edit}>
          <Pencil className="size-4" />
          编辑
        </DropdownMenuItem>
        <DropdownMenuItem
          className={cn(item, 'text-destructive focus:bg-destructive/10')}
          onClick={remove}
        >
          <Trash2 className="size-4" />
          删除
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function renderMemberActions(member: Member, edit: () => void, remove: () => void) {
  return <MemberActions member={member} edit={edit} remove={remove} />
}

function readMembers(key: string, initial: Member[]): Member[] {
  const stored = sessionStorage.getItem(key)
  return stored ? JSON.parse(stored) : initial
}

function readField(form: FormData, key: string) {
  const value = form.get(key)
  return typeof value === 'string' ? value : ''
}

function isStatus(value: string): value is Member['status'] {
  return value in statuses
}

function setRowSelected(
  current: RowSelectionState,
  id: string,
  selected: boolean,
): RowSelectionState {
  if (selected) return { ...current, [id]: true }
  const next = { ...current }
  delete next[id]
  return next
}

export function TableDemo({ id }: { id: number }) {
  return <MemberDemo key={id} id={id} />
}

function MemberDemo({ id }: { id: number }) {
  const storageKey = 'quiai:table-demo:' + id
  const initial = React.useMemo(() => (id === 1 ? seed : seed.slice(0, id === 5 ? 1 : 3)), [id])
  const [members, setMembers] = React.useState(() =>
    id === 1 || id === 2 ? readMembers(storageKey, initial) : initial,
  )
  const [search, setSearch] = React.useState('')
  const [selection, setSelection] = React.useState<RowSelectionState>({})
  const [page, setPage] = React.useState(1)
  const [settings, setSettings] = React.useState(defaults)
  const [refreshing, setRefreshing] = React.useState(false)
  const [editor, setEditor] = React.useState<Member | 'new' | null>(null)
  const [deleting, setDeleting] = React.useState<Member[]>([])
  const editing = editor === 'new' ? null : editor
  const selected = members.filter((member) => selection[member.id])
  const matches = React.useMemo(() => {
    const query = search.trim().toLowerCase()
    return members.filter(({ name, email, role, status }) =>
      [name, email, role, status].some((value) => value.toLowerCase().includes(query)),
    )
  }, [members, search])

  function save(next: Member[]) {
    if (id === 1 || id === 2) sessionStorage.setItem(storageKey, JSON.stringify(next))
    setMembers(next)
    setSelection({})
    setPage(1)
  }

  function saveMember(form: FormData) {
    const name = readField(form, 'name').trim()
    const email = readField(form, 'email').trim().toLowerCase()
    if (!name) throw new Error('请输入成员姓名')
    if (members.some((member) => member.id !== editing?.id && member.email === email)) {
      throw new Error('该邮箱已被其他成员使用')
    }
    const statusValue = readField(form, 'status')
    const status: Member['status'] = isStatus(statusValue) ? statusValue : '正常'
    const member: Member = {
      id: editing?.id ?? String(Date.now()),
      name,
      email,
      role: readField(form, 'role'),
      status,
      joined: editing?.joined ?? new Date().toLocaleDateString('sv-SE'),
      color: editing?.color ?? members.length % avatars.length,
    }
    save(
      editing
        ? members.map((item) => (item.id === editing.id ? member : item))
        : [member, ...members],
    )
    setSearch('')
  }

  const columns = React.useMemo(() => {
    const visible = settings
      .filter((column) => column.visible)
      .map((column) => memberColumns[column.id])
      .filter(
        (column): column is ColumnDef<typeof dataTableFeatures, Member> => column !== undefined,
      )
    if (id === 1) {
      visible.push({
        id: 'actions',
        header: '操作',
        cell: ({ row }) =>
          renderMemberActions(
            row.original,
            () => setEditor(row.original),
            () => setDeleting([row.original]),
          ),
      })
    }
    return visible
  }, [settings, id])

  const columnSettings = (
    <ColumnSettings
      columns={settings}
      onChange={setSettings}
      onReset={() => setSettings(defaults)}
    />
  )
  return (
    <div className="min-w-0 space-y-4">
      {(id === 1 || id === 2) && (
        <TableToolbar
          search={search}
          placeholder="搜索姓名、邮箱…"
          onSearchChange={(value) => {
            setSearch(value)
            setPage(1)
            setSelection({})
          }}
          selectedCount={selected.length}
          onDelete={() => setDeleting(selected)}
          onExport={() => exportCsv(matches)}
          refreshing={refreshing}
          onRefresh={() => {
            setMembers(readMembers(storageKey, initial))
            setSelection({})
            setRefreshing(true)
            window.setTimeout(() => setRefreshing(false), 500)
          }}
          onAdd={() => setEditor('new')}
          addLabel="新增成员"
        >
          {id === 1 && columnSettings}
        </TableToolbar>
      )}
      {id === 3 && <div className="flex justify-end">{columnSettings}</div>}
      {(id === 1 || id === 3) && (
        <DataTable
          columns={columns}
          data={matches}
          getRowId={(member) => member.id}
          pageSize={id === 1 ? 5 : undefined}
          page={page}
          onPageChange={setPage}
          selection={id === 1 ? selection : undefined}
          onSelectionChange={id === 1 ? setSelection : undefined}
          rowLabel={(member) => member.name}
          emptyText={search ? '没有匹配的成员' : '暂无成员'}
        />
      )}
      {id === 4 && (
        <div className="flex justify-end">
          <Button onClick={() => setEditor('new')}>
            <Plus />
            新增成员
          </Button>
        </div>
      )}
      {(id === 2 || id === 4 || id === 5) && (
        <div className="divide-y rounded-lg border">
          {matches.map((member) => (
            <div key={member.id} className="flex items-center gap-3 px-4 py-3">
              {id === 2 && (
                <Checkbox
                  aria-label={'选择' + member.name}
                  className="size-4 shrink-0"
                  checked={!!selection[member.id]}
                  onCheckedChange={(checked) =>
                    setSelection(setRowSelected(selection, member.id, checked))
                  }
                />
              )}
              <Identity member={member} />
              <span className="ml-auto hidden text-sm text-muted-foreground sm:block">
                {member.role}
              </span>
              {id === 4 && (
                <Button
                  size="sm"
                  variant="outline"
                  className="max-sm:ml-auto"
                  onClick={() => setEditor(member)}
                >
                  <Pencil />
                  编辑
                </Button>
              )}
              {id === 5 && (
                <Button
                  size="sm"
                  variant="destructive"
                  className="max-sm:ml-auto"
                  onClick={() => setDeleting([member])}
                >
                  <Trash2 />
                  删除成员
                </Button>
              )}
            </div>
          ))}
          {!matches.length && (
            <div
              className="flex items-center justify-center gap-3 p-6 text-sm text-muted-foreground"
              role="status"
            >
              {search ? '没有匹配的成员' : '暂无成员'}
              {!search && (
                <Button variant="outline" size="sm" onClick={() => save(initial)}>
                  <RotateCcw />
                  恢复示例
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      <FormDialog
        open={!!editor}
        onOpenChange={(open) => {
          if (!open) setEditor(null)
        }}
        title={editing ? '编辑成员' : '新增成员'}
        submitLabel={editing ? '保存修改' : '新增成员'}
        onSubmit={saveMember}
      >
        <label>
          姓名
          <Input
            name="name"
            required
            maxLength={40}
            defaultValue={editing?.name}
            placeholder="请输入姓名"
            className={fieldStyle}
          />
        </label>
        <label>
          邮箱
          <Input
            name="email"
            required
            type="email"
            maxLength={150}
            defaultValue={editing?.email}
            placeholder="name@quiai.cn"
            className={fieldStyle}
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { name: 'role', label: '角色', value: editing?.role ?? '编辑者', options: roles },
            {
              name: 'status',
              label: '状态',
              value: editing?.status ?? '正常',
              options: Object.keys(statuses),
            },
          ].map(({ name, label, value, options }) => (
            <div key={name} className="grid min-w-0 gap-1.5">
              <label htmlFor={name}>{label}</label>
              <Select name={name} defaultValue={value}>
                <SelectTrigger id={name} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {options.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </FormDialog>
      <ConfirmAction
        open={deleting.length > 0}
        onOpenChange={(open) => {
          if (!open) setDeleting([])
        }}
        title="确认删除成员？"
        destructive
        confirmLabel="确认删除"
        description={
          deleting.length === 1
            ? '将从列表中删除「' + deleting[0]?.name + '」。'
            : '将从列表中删除所选的 ' + deleting.length + ' 名成员。'
        }
        onConfirm={() => save(members.filter((member) => !deleting.includes(member)))}
      />
    </div>
  )
}
