
import { storage } from "./storage";

export async function startScheduledTasks() {
  // Check and send welcome messages every hour
  setInterval(async () => {
    try {
      const settings = await storage.getWelcomeMessageSettings();
      
      if (!settings || !settings.isScheduled || !settings.isActive) {
        return;
      }

      const now = new Date();
      const lastSent = settings.lastSentAt ? new Date(settings.lastSentAt) : null;
      
      if (!lastSent) {
        // Never sent before, send now
        await sendWelcomeMessages(settings);
        return;
      }

      const hoursSinceLastSend = (now.getTime() - lastSent.getTime()) / (1000 * 60 * 60);
      
      if (hoursSinceLastSend >= settings.scheduleIntervalHours) {
        await sendWelcomeMessages(settings);
      }
    } catch (error) {
      console.error("Error in scheduled welcome message task:", error);
    }
  }, 60 * 60 * 1000); // Check every hour

  console.log("✅ Scheduled tasks started");
}

async function sendWelcomeMessages(settings: any) {
  const botToken = process.env.BOT_TOKEN;
  if (!botToken) {
    console.error("Bot token not configured for scheduled messages");
    return;
  }

  console.log("📤 Sending scheduled welcome messages...");
  let sentCount = 0;
  let errorCount = 0;

  try {
    if (settings.targetType === "channels") {
      // Send to channels
      const channelIds = settings.channelIds ? settings.channelIds.split(",").map((id: string) => id.trim()) : [];
      
      for (const channelId of channelIds) {
        try {
          const buttons = settings.buttons ? JSON.parse(settings.buttons) : [];
          const inlineKeyboard = buttons.length > 0 ? {
            inline_keyboard: [buttons.map((btn: any) => ({
              text: btn.name,
              url: btn.url
            }))]
          } : undefined;

          await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: channelId,
              text: settings.messageText,
              reply_markup: inlineKeyboard,
              parse_mode: "HTML"
            })
          });
          sentCount++;
        } catch (error) {
          console.error(`Failed to send to channel ${channelId}:`, error);
          errorCount++;
        }
      }
    } else {
      // Send to all users
      const users = await storage.getAllUsers();
      
      for (const user of users) {
        try {
          const personalizedText = settings.messageText.replace(/<username>/g, user.firstName || user.username);
          const buttons = settings.buttons ? JSON.parse(settings.buttons) : [];
          const inlineKeyboard = buttons.length > 0 ? {
            inline_keyboard: [buttons.map((btn: any) => ({
              text: btn.name,
              url: btn.url
            }))]
          } : undefined;

          await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: user.telegramId,
              text: personalizedText,
              reply_markup: inlineKeyboard,
              parse_mode: "HTML"
            })
          });
          sentCount++;
          
          // Small delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 50));
        } catch (error) {
          console.error(`Failed to send to user ${user.telegramId}:`, error);
          errorCount++;
        }
      }
    }

    // Update last sent time
    await storage.updateWelcomeMessageSettings({
      ...settings,
      lastSentAt: new Date()
    });

    console.log(`✅ Scheduled welcome messages sent. Success: ${sentCount}, Errors: ${errorCount}`);
  } catch (error) {
    console.error("Error sending scheduled welcome messages:", error);
  }
}
