
import api from './api'

const PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)

  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/')

  const rawData = window.atob(base64)

  return Uint8Array.from(
    [...rawData].map(character => character.charCodeAt(0))
  )
}

export async function enablePushNotifications() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    throw new Error('Push notifications are not supported by this browser.')
  }

  if (!PUBLIC_KEY) {
    throw new Error('VAPID public key is not configured.')
  }

  const permission = await Notification.requestPermission()

  if (permission !== 'granted') {
    throw new Error('Notification permission was not granted.')
  }

  const registration = await navigator.serviceWorker.ready

  let subscription = await registration.pushManager.getSubscription()

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(PUBLIC_KEY)
    })
  }

  await api.post('/push/subscribe', subscription.toJSON())

  return subscription
}

export async function disablePushNotifications() {
  const registration = await navigator.serviceWorker.ready

  const subscription = await registration.pushManager.getSubscription()

  if (!subscription) return

  await api.post('/push/unsubscribe', {
    endpoint: subscription.endpoint
  })

  await subscription.unsubscribe()
}
