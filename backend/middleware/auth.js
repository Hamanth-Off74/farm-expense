const { ClerkExpressRequireAuth, createClerkClient } = require('@clerk/clerk-sdk-node');
const User = require('../models/User');

const clerkClient = createClerkClient({ 
  secretKey: process.env.CLERK_SECRET_KEY, 
  publishableKey: process.env.CLERK_PUBLISHABLE_KEY 
});

const syncUserToDb = async (req, res, next) => {
  try {
    const clerkId = req.auth?.userId;
    if (!clerkId) {
      return res.status(401).json({ message: 'Not authorized: No Clerk ID found in request' });
    }

    // First try to find by clerkId
    let user = await User.findOne({ clerkId });

    if (!user) {
      // Fetch clerk profile to get email/name
      const clerkUser = await clerkClient.users.getUser(clerkId);
      const email = clerkUser.emailAddresses[0]?.emailAddress || null;
      const name = `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'Clerk User';

      if (email) {
        // Try to link an existing account by email (no clerkId yet)
        user = await User.findOneAndUpdate(
          { email, clerkId: { $exists: false } },
          { $set: { clerkId, name } },
          { new: true }
        );

        if (!user) {
          // Also try: email exists but clerkId is null/undefined
          user = await User.findOneAndUpdate(
            { email },
            { $set: { clerkId, name } },
            { new: true }
          );
        }
      }

      // If still no user, create a new one using upsert to avoid duplicate key errors
      if (!user) {
        user = await User.findOneAndUpdate(
          { clerkId },
          { $setOnInsert: { clerkId, email, name } },
          { upsert: true, new: true }
        );
      }
    }

    req.user = user;
    next();
  } catch (err) {
    console.error('Error syncing Clerk user to DB:', err);
    // If it's a duplicate key error, try to just find the user
    if (err.code === 11000) {
      try {
        const clerkId = req.auth?.userId;
        const user = await User.findOne({ clerkId });
        if (user) {
          req.user = user;
          return next();
        }
      } catch (fallbackErr) {
        console.error('Fallback lookup also failed:', fallbackErr);
      }
    }
    return res.status(500).json({ message: 'Internal Server Error syncing user' });
  }
};

const protect = [
  ClerkExpressRequireAuth(),
  syncUserToDb
];

module.exports = { protect };
