// src/jobs/monthlyEmail.job.ts
import cron from "node-cron"       //npm install node-cron  and //npm install -D @types/node-cron
import User from "../models/User.model"
import sendEmail from "../utils/sendEmail"

//this cronJob example sends a mail to all the users on the first of every month.

// runs at 9am on the 1st of every month      
cron.schedule("0 9 1 * *", async () => {      //minute(0) hour(9) day-of-the-month(1) month(*) dayofweek(*)  //9 is from 24 hour clock:  check some example crons below 
  console.log("Running monthly email job...")    
  
  const users = await User.find({ 
    isVerified: true, 
    isBanned: false,
    "notifications.email": true 
  }).select("email username")

  for (let i = 0; i < users.length; i += 50) {
    const batch = users.slice(i, i + 50)
    await Promise.all(
      batch.map(user => sendEmail({
        to: user.email,
        subject: "Monthly Nexus Update",
        html: `<h1>Hi ${user.username}!</h1><p>We miss you, see what's new on Nexus this month...</p>`
      }))
    )
  }
  
  console.log(`Monthly email sent to ${users.length} users`)
})


// Example crons: 

// */5 * * * * : Every 5 minutes


// 0 * * * *: Every hour


// 0 9 * * *: Every day at 9 AM


// 0 9 * * 1: Every Monday at 9 AM


// 0 9 1 * *: Every month on the 1st at 9 AM