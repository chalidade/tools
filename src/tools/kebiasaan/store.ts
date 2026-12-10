import { localStore, newId } from '@/lib/local-store'
import type { Habit, Khatam } from './habits'

const habits = localStore<Habit>('tools-kebiasaan')
export const listHabits = habits.list
export const saveHabit = habits.save
export const deleteHabit = habits.remove

const plans = localStore<Khatam>('tools-kebiasaan-khatam')
export const listPlans = plans.list
export const savePlan = plans.save
export const deletePlan = plans.remove
export { newId }
