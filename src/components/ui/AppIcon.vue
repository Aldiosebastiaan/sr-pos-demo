<script setup>
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  PackageOpen,
  ArrowLeftRight,
  ListPlus,
  ClipboardCheck,
  Wallet,
  History,
  ChartColumn,
  Search,
  ArrowRight,
  Bell,
  ChevronDown,
  Plus,
  Pencil,
  Trash2,
  Printer,
  CalendarDays,
  Menu,
  PanelLeftClose,
  LogOut,
  TrendingUp,
  X,
  Eye,
  EyeOff,
} from '@lucide/vue'

defineProps({
  name: { type: String, required: true },
  size: { type: Number, default: 20 },
})

// Import only the icons used by the POS; keep one consistent outline style.
const icons = {
  dashboard: LayoutDashboard,
  box: Package,
  cart: ShoppingCart,
  receive: PackageOpen,
  transfer: ArrowLeftRight,
  restock: ListPlus,
  check: ClipboardCheck,
  wallet: Wallet,
  history: History,
  report: ChartColumn,
  search: Search,
  arrow: ArrowRight,
  bell: Bell,
  down: ChevronDown,
  plus: Plus,
  edit: Pencil,
  trash: Trash2,
  print: Printer,
  calendar: CalendarDays,
  menu: Menu,
  'panel-collapse': PanelLeftClose,
  logout: LogOut,
  trend: TrendingUp,
  close: X,
  eye: Eye,
  'eye-off': EyeOff,
}
</script>

<template>
  <component
    :is="icons[name] || Package"
    class="shrink-0 align-middle"
    :size="size"
    :stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    fill="none"
    aria-hidden="true"
  />
</template>
