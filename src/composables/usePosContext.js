import { inject } from 'vue'

export const POS_CONTEXT = Symbol('pos-context')

export function usePosContext() {
  const context = inject(POS_CONTEXT)
  if (!context) throw new Error('POS components must be rendered inside App.vue.')
  return context
}
