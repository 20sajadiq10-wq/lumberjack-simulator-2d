const CACHE = 'lumberjack-v1';
const ASSETS = [
  './', './index.html', './manifest.json',
  './css/main.css', './css/ui.css', './css/inventory.css', './css/mobile.css',
  './js/main.js',
  './js/engine/Game.js', './js/engine/Renderer.js', './js/engine/Input.js',
  './js/engine/Audio.js', './js/engine/SaveManager.js',
  './js/world/World.js', './js/world/MapGenerator.js',
  './js/world/DayNight.js', './js/world/Weather.js',
  './js/entities/Player.js', './js/entities/NPC.js', './js/entities/Tree.js',
  './js/entities/Enemy.js', './js/entities/Item.js',
  './js/systems/Inventory.js', './js/systems/Crafting.js', './js/systems/Combat.js',
  './js/systems/QuestSystem.js', './js/systems/SkillTree.js', './js/systems/Economy.js',
  './js/ui/HUD.js', './js/ui/InventoryUI.js', './js/ui/DialogueUI.js', './js/ui/MenuUI.js',
  './js/data/items.json', './js/data/quests.json', './js/data/enemies.json',
  './js/data/recipes.json', './js/data/dialogues.json'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match('./index.html'))));
});
