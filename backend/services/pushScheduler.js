const webpush = require('web-push');
const Task = require('../models/Task');
const User = require('../models/User');
const { sendSMS } = require('./twilioService');

const startScheduler = () => {
  // Wait a few seconds for environment variables to be fully loaded
  setTimeout(() => {
    if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
      console.warn('⚠️ VAPID keys not configured in .env. Background push notifications disabled.');
    } else {
      try {
        webpush.setVapidDetails(
          'mailto:agritrack@example.com',
          process.env.VAPID_PUBLIC_KEY,
          process.env.VAPID_PRIVATE_KEY
        );
        console.log('⏰ Push Notification Service initialized successfully.');
      } catch (err) {
        console.error('❌ Failed to initialize web-push details:', err.message);
      }
    }

    setInterval(async () => {
      try {
        const now = new Date();
        
        // Find tasks that are pending, due, and not yet alerted
        const tasks = await Task.find({
          status: 'pending',
          alerted: false,
          dueDate: { $lte: now }
        }).populate('user');

        for (const task of tasks) {
          if (!task.user) {
            task.alerted = true;
            await task.save();
            continue;
          }

          // 1. Web Push Notification
          if (task.user.pushSubscription) {
            console.log(`Sending push notification for task: "${task.title}" to user: "${task.user.name}"`);
            
            const payload = JSON.stringify({
              title: '⏰ Farm Task Reminder!',
              body: `Time to start task: "${task.title}"!\nDetails: ${task.description || 'No additional details'}`
            });

            try {
              await webpush.sendNotification(task.user.pushSubscription, payload);
              console.log(`✅ Push notification sent successfully for task: "${task.title}"`);
            } catch (pushErr) {
              console.error(`❌ Failed to send push notification to user ${task.user._id}:`, pushErr.message);
              // Handle expired subscription
              if (pushErr.statusCode === 410 || pushErr.statusCode === 404) {
                await User.findByIdAndUpdate(task.user._id, { pushSubscription: null });
                console.log(`Cleared expired push subscription for user ${task.user._id}`);
              }
            }
          }

          // 2. Twilio SMS Notification
          if (task.user.phone) {
            console.log(`Sending Twilio SMS for task: "${task.title}" to phone: "${task.user.phone}"`);
            const smsBody = `⏰ AgriTrack Reminder:\n\nHello ${task.user.name || 'Farmer'},\nIt is time to start your task: "${task.title}".\nDetails: ${task.description || 'No additional details'}`;
            await sendSMS(task.user.phone, smsBody);
          }

          // Always mark task as alerted to prevent sending repeating alerts
          task.alerted = true;
          await task.save();
        }
      } catch (err) {
        console.error('Error in task notification scheduler loop:', err);
      }
    }, 15000); // Check every 15 seconds
  }, 5000);
};

module.exports = { startScheduler };
