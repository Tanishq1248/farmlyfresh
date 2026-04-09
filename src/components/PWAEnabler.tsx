'use client'
import { useEffect } from 'react'

export function PWAEnabler() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('/sw.js').then(
          function (registration) {
            console.log('PWA Service Worker registered successfully', registration.scope)
          },
          function (err) {
            console.log('PWA Service Worker registration failed ', err)
          }
        )
      })
    }
  }, [])
  return null
}