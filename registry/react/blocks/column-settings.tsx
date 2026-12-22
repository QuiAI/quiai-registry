'use client'

import * as React from 'react'
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Columns3, GripVertical } from 'lucide-react'
import { Popover } from '@base-ui/react/popover'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface ColumnSetting {
  id: string
  label: string
  visible: boolean
}

export interface ColumnSettingsProps<T extends ColumnSetting = ColumnSetting> {
  columns: T[]
  onChange: (columns: T[]) => void
  onReset?: () => void
  testId?: string
}

function SortableColumn({
  column,
  disabled,
  toggle,
}: {
  column: ColumnSetting
  disabled: boolean
  toggle: () => void
}): React.JSX.Element {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: column.id })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'relative flex h-9 items-center gap-1 rounded-md bg-popover px-1 hover:bg-muted',
        isDragging && 'z-10 shadow-md',
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`拖动${column.label}列排序`}
        className="grid size-7 cursor-grab touch-none place-items-center rounded text-muted-foreground hover:text-foreground active:cursor-grabbing"
      >
        <GripVertical className="size-4" />
      </button>
      <label className="flex h-full flex-1 cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={column.visible}
          disabled={disabled}
          onChange={toggle}
          className="size-3.5 accent-primary"
        />
        {column.label}
      </label>
    </div>
  )
}

export function ColumnSettings<T extends ColumnSetting>({
  columns,
  onChange,
  onReset,
  testId = 'column-settings',
}: ColumnSettingsProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const visibleCount = columns.filter((column) => column.visible).length
  const ids = columns.map((column) => column.id)
  return (
    <Popover.Root>
      <Popover.Trigger
        render={
          <Button type="button" variant="outline" data-testid={testId}>
            <Columns3 />
            列设置
          </Button>
        }
      />
      <Popover.Portal>
        <Popover.Positioner
          className="isolate z-50 outline-none"
          align="end"
          sideOffset={6}
          collisionPadding={8}
        >
          <Popover.Popup
            aria-label="列设置"
            className="z-50 max-h-[var(--available-height)] w-52 overflow-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg"
          >
            <div className="flex items-center justify-between border-b px-2 py-1.5 text-sm font-medium">
              显示列
              {onReset && (
                <Button
                  type="button"
                  size="sm"
                  variant="link"
                  className="h-6 px-1 text-xs"
                  onClick={onReset}
                >
                  重置
                </Button>
              )}
            </div>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              accessibility={{
                screenReaderInstructions: {
                  draggable: '按空格开始排序，上下方向键移动，空格确认，Esc 取消。',
                },
              }}
              onDragEnd={({ active, over }) => {
                if (!over || active.id === over.id) return
                const from = ids.indexOf(String(active.id))
                const to = ids.indexOf(String(over.id))
                if (from >= 0 && to >= 0) onChange(arrayMove(columns, from, to))
              }}
            >
              <SortableContext items={ids} strategy={verticalListSortingStrategy}>
                {columns.map((column) => (
                  <SortableColumn
                    key={column.id}
                    column={column}
                    disabled={column.visible && visibleCount === 1}
                    toggle={() =>
                      onChange(
                        columns.map((item) =>
                          item.id === column.id ? { ...item, visible: !item.visible } : item,
                        ),
                      )
                    }
                  />
                ))}
              </SortableContext>
            </DndContext>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
