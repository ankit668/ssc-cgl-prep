const CACHE_NAME = 'ssc-prep-tier2-v51';
const urlsToCache = [
  './',
  './manifest.json',
  './index.html',
  './styles.css',
  './eduqity.css',
  './ai_mentor.css',
  './ai_mentor.js',
  './reminder.js',
  './app.js',
  './enhancements.js',
  './ntpc26_hub.html',
  './ntpc26_data.js',
  './cgl26_reasoning.html',
  './cgl26_reasoning_data.js',
  './cgl26_english.html',
  './cgl26_english_data.js',
  './cgl26_gk.html',
  './cgl26_gk_data.js',
  './xmp.html',
  './xmp_data.js',
  './xmp_set1.html',
  './xmp_set1_data.js',
  './xmp_set2.html',
  './xmp_set2_data.js',
  './xmp_set3.html',
  './xmp_set3_data.js',
  './xmp_set4.html',
  './xmp_set4_data.js',
  './maths_obsession_d1.html',
  './maths_obsession_d1_data.js',
  './mixture_alligation.html',
  './mixture_alligation_data.js',
  './algebra.html',
  './algebra_data.js',
  './trigonometry.html',
  './trigonometry_data.js',
  './geometry.html',
  './geometry_data.js',
  './mensuration_2d.html',
  './mensuration_2d_data.js',
  './mensuration_3d.html',
  './mensuration_3d_data.js',
  './mensuration.html',
  './reasoning_cheat_sheet.html',
  './vocab_maestro.html',
  './vocab_maestro_data.js',
  './steno_vocab_hub.html',
  './steno_vocab_data.js',
  './progress.html',
  './phase14_quiz.html',
  './tracker.html',
  './rrb_cgl_ga_hub.html',
  './rrb_cgl_ga_notes.html',
  './rrb_cgl_ga_data.js',
  './mock_test.html',
  './real_shifts.html',
  './real_gs_shifts.html',
  './real_gs_shifts_data.js',
  './gs_practice_sets.html',
  './gs_practice_sets_data.js',
  './grand_mocks.html',
  './grand_mocks_data.js',
  './practice_sets.html',
  './math_part1.html',
  './math_part2.html',
  './affixes_data.js',
  './affixes_mcqs.js',
  './affixes_ui.js',
  './cgl2025_questions.js',
  './english_drills.js',
  './grammar_mcqs.js',
  './grammar_rules.js',
  './grammar_ui.js',
  './ncert_notes.js',
  './ncert_qs.js',
  './ncert_vocab.js',
  './ows_data.js',
  './ows_mcqs.js',
  './ows_ui.js',
  './quant_drills.js',
  './questions.js',
  './reasoning_generator.js',
  './roots_ui.js',
  './root_mcqs.js',
  './root_words.js',
  './vocab_data.js',
  './fatman_data.js',
  './fatman_ui.js',
  './history_data.js',
  './medieval_data.js',
  './modern_data.js',
  './polity_data.js',
  './economics_data.js',
  './science_data.js',
  './environment_data.js',
  './current_affairs_data.js',
  './static_gk_data.js',
  './ca_data.js',
  './rajbhasha_data.js',
  './assets/maps/airports_map.jpg',
  './assets/maps/energy_map_1.jpg',
  './assets/maps/energy_map_2.jpg',
  './assets/maps/himalayas_map.jpg',
  './assets/maps/ocean_currents.jpg',
  './assets/maps/rivers_map.jpg',
  './assets/maps/waterways_map.jpg',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return Promise.all(
          urlsToCache.map(url => {
            return fetch(new Request(url, { cache: 'no-store' }))
              .then(response => {
                if (!response.ok) {
                  console.log('Failed to fetch ' + url);
                  return;
                }
                return cache.put(url, response);
              }).catch(err => console.error('Fetch err', err));
          })
        );
      })
  );
});

self.addEventListener('fetch', event => {
  // Never intercept non-GET requests (e.g., Gemini API POST) or cross-origin requests
  if (event.request.method !== 'GET') return;
  let reqUrl;
  try {
    reqUrl = new URL(event.request.url);
  } catch (e) {
    return;
  }
  if (reqUrl.origin !== self.location.origin) return;

  const pathname = reqUrl.pathname;
  const isDynamic =
    pathname.endsWith('/') ||
    pathname.endsWith('.html') ||
    pathname.endsWith('.js') ||
    pathname.endsWith('.css') ||
    pathname.endsWith('.json');

  if (isDynamic) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match(event.request, { ignoreSearch: true }))
    );
    return;
  }

  // Cache-First with Network & ignoreSearch fallback for images, icons, and maps
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true })
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request).then(networkResp => {
          if (!networkResp || networkResp.status !== 200 || networkResp.type !== 'basic') {
            return networkResp;
          }
          const responseToCache = networkResp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseToCache));
          return networkResp;
        }).catch(() => caches.match(event.request, { ignoreSearch: true }));
      })
  );
});

self.addEventListener('activate', event => {
  self.clients.claim();
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Notification Click Handler (Maestro Ma'am Daily Reminder)
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) ? event.notification.data.url : 'vocab_maestro.html';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windowClients => {
      for (let client of windowClients) {
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
