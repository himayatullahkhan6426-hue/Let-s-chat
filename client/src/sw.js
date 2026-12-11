
import {
  precacheAndRoute,
  createHandlerBoundToURL
} from 'workbox-precaching'

import {
  registerRoute,
  NavigationRoute
} from 'workbox-routing'

// Cache application files for offline use.
precacheAndRoute(self.__WB_MANIFEST)

// Support offline page navigation.
const navigationHandler = createHandlerBoundToURL('/index.html')

registerRoute(
  new NavigationRoute(navigationHandler)
)

// Receive push notifications.
self.addEventListener('push', event => {
  let data = {
    title: "Let's Chat",
    body: 'You have a new message.',
    url: '/'
  }

  if (event.data) {
    try {
      data = {
        ...data,
        ...event.data.json()
      }
    } catch {
      data.body = event.data.text()
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/lets-chat-icon-192.png',
      badge: '/lets-chat-icon-192.png',
      data: { url: data.url || '/' },
      tag: data.tag || 'lets-chat-message',
      renotify: true
    })
  )
})

// Open app when notification is clicked.
self.addEventListener('notificationclick', event => {
  event.notification.close()

  const url = event.notification.data?.url || '/'

  event.waitUntil(
    self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then(clientList => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate(url)
          return client.focus()
        }
      }

      return self.clients.openWindow(url)
    })
  )
})
