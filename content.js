// --- CONFIG ---
const targetChannelIds = [
    "1115861125913903195", // announcements
    "1318575722398220308", // gold
    "1318574998499360778", // forex
    "1397078127565606912", // student
    "1431124402648387739", // general
    "1431124402648387740", // lightning clips
  ];
  
  const TELEGRAM_BOT_TOKEN = "8264284489:AAFVr6Q4HTYwmvgrFVSz135TZS9Z2icxGMw";
  const TELEGRAM_CHAT_ID = "793433880";
  const CHECK_INTERVAL = 5000;
  
  // --- STATE ---
  let lastUnreadMap = new Map();
  let intervalId = null;
  
  // --- UTILS ---
  async function sendTelegram(msg) {
    console.log("🌐 Attempting Telegram send...");
    try {
      const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: msg
        })
      });
  
      const data = await response.json();
      if (data.ok) {
        console.log("✅ Telegram message sent:", msg);
      } else {
        console.error("⚠️ Telegram API responded with error:", data);
      }
    } catch (err) {
      console.error("❌ Telegram network error:", err);
    }
  }
  
  // --- CORE ---
  function startMonitor() {
    if (intervalId) clearInterval(intervalId);
    console.log("🔍 Discord unread monitor started.");
  
    intervalId = setInterval(() => {
      const allChannels = Array.from(document.querySelectorAll('a[data-list-item-id^="channels___"]'));
      console.log(`🔁 Checking ${targetChannelIds.length} channels at ${new Date().toLocaleTimeString()}`);
  
      targetChannelIds.forEach(id => {
        const target = allChannels.find(a => a.dataset.listItemId.includes(id));
        if (!target) {
          console.warn(`⚪ Channel ${id} not found in DOM`);
          return;
        }
  
        // ✅ UPDATED: future-proof unread detection
        const hasUnread = !!target.closest('li')?.querySelector('[class*="unread"]');
        const wasUnread = lastUnreadMap.get(id) || false;
  
        // Optional: extract readable channel name
        const channelName = target.textContent.trim().split('\n')[0];
  
        if (hasUnread !== wasUnread) {
          console.log(`📋 Channel ${channelName} (${id}): wasUnread=${wasUnread}, hasUnread=${hasUnread}`);
        }
  
        if (hasUnread && !wasUnread) {
          const msg = `📢 New unread in Discord channel "${channelName}" (${id}) at ${new Date().toLocaleTimeString()}`;
          console.log("🚀 Detected NEW unread message! Sending alert...");
          sendTelegram(msg);
        }
  
        lastUnreadMap.set(id, hasUnread);
      });
    }, CHECK_INTERVAL);
  }
  
  // --- CONTROL ---
  function stopMonitor() {
    clearInterval(intervalId);
    intervalId = null;
    console.log("🛑 Discord unread monitor stopped.");
  }
  
  startMonitor();
  