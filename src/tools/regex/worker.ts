// Runs the match away from the page: a pattern that backtracks forever only
// stalls this worker, which the page kills after a time limit.
import { runRegex, type RegexJob } from './match'

self.onmessage = (e: MessageEvent<RegexJob>) => self.postMessage(runRegex(e.data))
