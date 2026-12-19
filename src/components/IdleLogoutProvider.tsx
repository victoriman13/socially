'use client'

import { useEffect, useRef } from 'react'
import { useClerk, useAuth } from '@clerk/nextjs'

// 1. Evlo neram summa irundha logout aaganum (Inga 5 mins set pannirukkom)
// const IDLE_TIMEOUT = 5 * 60 * 1000 // 5 minutes in milliseconds
const IDLE_TIMEOUT = 1 * 60 * 1000 // 5 minutes in milliseconds

export function IdleLogoutProvider({ children }: { children: React.ReactNode }) {
  const { signOut } = useClerk()
  const { isSignedIn } = useAuth()
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // 2. User login pannala-na indha timer thevai illa
    if (!isSignedIn) return

    // 3. Timer-a reset panra function
    const resetTimer = () => {
      // Pazhaya timer odittu irundha adha cancel pannum
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }

      // Pudhu timer start pannum
      timerRef.current = setTimeout(() => {
        // 5 mins mudinjadhum Clerk signOut call aagi sign-in page-ku pogum
        signOut({ redirectUrl: '/home' })
      }, IDLE_TIMEOUT)
    }

    // 4. User active-a irukkaradha kandupudikka browser events
    const activityEvents = [
      'mousemove',
      'keydown',
      'click',
      'scroll',
      'touchstart',
    ]

    // Ovvoru event nadakkum podhum timer-a reset pannum
    activityEvents.forEach((event) => {
      window.addEventListener(event, resetTimer)
    })

    // Page load aanadhum first time timer-a start pannum
    resetTimer()

    // 5. Cleanup: Component close aagum podhu memory leak aagama irukka
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      activityEvents.forEach((event) => {
        window.removeEventListener(event, resetTimer)
      })
    }
  }, [isSignedIn, signOut])

  return <>{children}</>
}
 