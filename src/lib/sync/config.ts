// Address of the sync relay (workers/sync, a Cloudflare Worker). Empty means
// this build has no relay: tools still keep everything on the device and the
// sync panel says it is not available yet. For testing, a device can point
// elsewhere with localStorage['toowl:sync-url'] = 'http://localhost:8787'.
export const SYNC_URL = ''
