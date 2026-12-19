import { useEffect, useState } from 'react'
import App from '../App'
import release from '../../public/web-version.json'

const policyUrl = import.meta.env.BASE_URL + 'web-version.json'
const cacheKey = 'kinderdy.minimumBuild.' + policyUrl

function cachedMinimum() {
  try { return Number(localStorage.getItem(cacheKey)) || 0 } catch { return 0 }
}

export function UpdateGate() {
  const [minimum, setMinimum] = useState(cachedMinimum)
  const [checking, setChecking] = useState(true)
  useEffect(() => {
    let active = true
    let busy = false
    let controller: AbortController | undefined
    async function check() {
      if (busy) return
      busy = true
      controller = new AbortController()
      const request = controller
      const timeout = window.setTimeout(() => request.abort(), 4500)
      try {
        const response = await fetch(policyUrl, {
          cache: 'no-store', signal: request.signal,
        })
        if (!response.ok) return
        const policy = await response.json()
        if (!active || !Number.isSafeInteger(policy.minimumBuild) || !Number.isSafeInteger(policy.build)
          || policy.minimumBuild < 1 || policy.minimumBuild > policy.build) return
        setMinimum(policy.minimumBuild)
        try { localStorage.setItem(cacheKey, String(policy.minimumBuild)) } catch { /* memory only */ }
      } catch { /* Retain the last valid policy when offline. */ }
      finally { clearTimeout(timeout); busy = false; if (active) setChecking(false) }
    }
    function onVisible() { if (!document.hidden) void check() }
    void check()
    const timer = window.setInterval(onVisible, 60000)
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('online', onVisible)
    return () => {
      active = false
      controller?.abort()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('online', onVisible)
    }
  }, [])
  if (minimum > release.build) {
    const refresh = () => {
      const url = new URL(location.href)
      url.searchParams.set('update', String(Date.now()))
      location.replace(url.href)
    }
    return <main className="wrap"><h1>Kemas kini diperlukan</h1>
      <p>Versi baharu KINDERDY KIDS tersedia. Sambungkan peranti ke internet untuk meneruskan.</p>
      <button className="btn btn-primary" onClick={refresh}>Kemas kini sekarang</button></main>
  }
  if (checking) return <main className="wrap" role="status">Menyemak versi…</main>
  return <App />
}
