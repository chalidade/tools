// Address of the sync relay (workers/sync, a Cloudflare Worker), deployed at
// toowl-sync.chalidade.workers.dev. Empty would mean no relay: tools keep
// everything on the device and the sync panel says it is not available yet.
// For testing, a device can point elsewhere with
// localStorage['toowl:sync-url'] = 'http://localhost:8787'.
export const SYNC_URL = 'https://toowl-sync.chalidade.workers.dev'
