/** Shared domain types mirrored from the backend contracts. */

export type AccountType = 'Checking' | 'Savings' | 'Cash' | 'Investment'
export type TransactionType = 'Income' | 'Expense'
export type TransactionStatus = 'Planned' | 'Executed'
export type TransactionOrigin = 'Manual' | 'InstallmentPart' | 'Recurrence' | 'Transfer' | 'Simulation' | 'Adjustment'
export type RecurrenceFrequency = 'Monthly' | 'Weekly' | 'Biweekly' | 'Yearly' | 'Custom'
export type InstallmentStatus = 'Pending' | 'Paid' | 'Cancelled'

export interface Account {
  id: string
  name: string
  type: AccountType
  initialBalance: number
  balanceAsOfDate: string
  isArchived: boolean
  currentBalance: number
}

export interface Category {
  id: string
  name: string
  type: TransactionType
  color: string
  icon?: string
}

export interface Transaction {
  id: string
  description: string
  amount: number
  type: TransactionType
  date: string
  status: TransactionStatus
  origin: TransactionOrigin
  notes?: string
  accountId?: string
  accountName?: string
  categoryId?: string
  categoryName?: string
  categoryColor?: string
}

export interface Recurrence {
  id: string
  description: string
  amount: number
  type: TransactionType
  frequency: RecurrenceFrequency
  interval: number
  dayOfMonth: number
  startDate: string
  endDate?: string
  isActive: boolean
  accountId?: string
  categoryId?: string
  categoryName?: string
  categoryColor?: string
  nextOccurrence?: string
}

export interface InstallmentPart {
  number: number
  amount: number
  dueDate: string
  status: InstallmentStatus
  transactionId?: string
}

export interface InstallmentPlan {
  id: string
  description: string
  totalAmount: number
  installmentsCount: number
  firstDueDate: string
  status: string
  paymentAccountId: string
  paymentAccountName?: string
  creditCardId?: string
  categoryId: string
  categoryName?: string
  categoryColor?: string
  paidAmount: number
  remainingAmount: number
  parts: InstallmentPart[]
}

export interface ProjectionMonthSummary {
  month: string
  income: number
  expense: number
  net: number
  openingBalance: number
  closingBalance: number
}

export interface ProjectionOverview {
  today: string
  currentBalance: number
  months: ProjectionMonthSummary[]
}

export interface ProjectionItem {
  id: string
  description: string
  amount: number
  type: TransactionType
  date: string
  status: TransactionStatus
  origin: TransactionOrigin
  accountId?: string
  accountName?: string
  categoryId?: string
  categoryName?: string
  categoryColor?: string
}

export interface ProjectionMonth {
  month: string
  openingBalance: number
  closingBalance: number
  items: ProjectionItem[]
}

export interface CategoryExpense {
  categoryId?: string
  categoryName?: string
  categoryColor?: string
  amount: number
}

export interface ApiHealth {
  status: string
  timestamp: string
}
