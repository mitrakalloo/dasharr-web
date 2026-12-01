import { BottomSheet } from '@/components/ui/BottomSheet'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'

export interface BottomSheetAction {
  id: string
  label: string
  description?: string
  icon?: React.ReactNode
  tone?: 'default' | 'primary' | 'danger' | 'accent'
  loading?: boolean
  disabled?: boolean
  onSelect: () => void
}

export interface ActionBottomSheetProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  desktop?: 'modal' | 'drawer'
  size?: 'md' | 'lg'
  actions?: BottomSheetAction[]
  children?: React.ReactNode
}

const BUTTON_VARIANT = {
  default: 'secondary',
  primary: 'primary',
  danger: 'danger',
  accent: 'accent',
} as const

export function ActionBottomSheet({
  open,
  onClose,
  title,
  subtitle,
  desktop = 'drawer',
  size = 'md',
  actions = [],
  children,
}: ActionBottomSheetProps) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      desktop={desktop}
      size={size}
    >
      <div className="space-y-4">
        {children}

        {actions.length > 0 ? (
          <div className={cn('space-y-2', children && 'border-t border-[var(--color-hairline)] pt-4')}>
            {actions.map((action) => (
              <Button
                key={action.id}
                variant={BUTTON_VARIANT[action.tone ?? 'default']}
                loading={action.loading}
                disabled={action.disabled}
                onClick={action.onSelect}
                className="w-full justify-start px-4 py-3 text-left"
              >
                {action.icon ? <span className="shrink-0">{action.icon}</span> : null}
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{action.label}</span>
                  {action.description ? (
                    <span className="block truncate text-[11px] font-normal opacity-80">
                      {action.description}
                    </span>
                  ) : null}
                </span>
              </Button>
            ))}
          </div>
        ) : null}
      </div>
    </BottomSheet>
  )
}
