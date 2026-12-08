import { initializeProductPricing } from '../utils/productPricing.js'
import { initializeStockLedger } from './stockLedger'
import { initialState } from '../data/initialState'

const STORAGE_KEY = 'sr-pos-v1'

export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved) {
      saved.kasbons ??= []
      return initializeStockLedger(initializeProductPricing(saved))
    }
  } catch {
    // Fall back to the initial catalog when stored data cannot be read.
  }
  return initializeStockLedger(initializeProductPricing(structuredClone(initialState)))
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
