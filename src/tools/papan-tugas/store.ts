import { collection } from '@/lib/sync'
import type { Board, Card } from './board'

export const boards = collection<Board>('papan-tugas:board')
export const cards = collection<Card>('papan-tugas:card')
