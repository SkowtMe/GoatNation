import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertVoteSchema } from "@shared/schema";

// Initialize Stripe - will be provided via environment variables
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
if (!stripeSecretKey) {
  console.error('Missing required Stripe secret: STRIPE_SECRET_KEY');
  console.error('Please add your Stripe secret key to environment variables');
  console.error('Get it from: https://dashboard.stripe.com/apikeys');
}

const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // GOAT routes
  app.get('/api/goats', async (req, res) => {
    try {
      const { sport, search } = req.query;
      
      let goats;
      if (search) {
        goats = await storage.getGoatsBySearch(search as string);
      } else if (sport && sport !== 'all') {
        goats = await storage.getGoatsBySport(sport as string);
      } else {
        goats = await storage.getAllGoats();
      }
      
      res.json(goats);
    } catch (error) {
      console.error("Error fetching GOATs:", error);
      res.status(500).json({ message: "Failed to fetch GOATs" });
    }
  });

  app.get('/api/goats/:id', async (req, res) => {
    try {
      const goat = await storage.getGoat(req.params.id);
      if (!goat) {
        return res.status(404).json({ message: "GOAT not found" });
      }
      res.json(goat);
    } catch (error) {
      console.error("Error fetching GOAT:", error);
      res.status(500).json({ message: "Failed to fetch GOAT" });
    }
  });

  // Battle routes
  app.get('/api/battles', async (req, res) => {
    try {
      const battles = await storage.getActiveBattles();
      res.json(battles);
    } catch (error) {
      console.error("Error fetching battles:", error);
      res.status(500).json({ message: "Failed to fetch battles" });
    }
  });

  app.get('/api/battles/:id', async (req, res) => {
    try {
      const battle = await storage.getBattle(req.params.id);
      if (!battle) {
        return res.status(404).json({ message: "Battle not found" });
      }
      res.json(battle);
    } catch (error) {
      console.error("Error fetching battle:", error);
      res.status(500).json({ message: "Failed to fetch battle" });
    }
  });

  // Voting routes
  app.post('/api/battles/:battleId/vote', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { battleId } = req.params;
      const { goatId } = req.body;

      // Check if user already voted for this battle
      const existingVote = await storage.getUserVoteForBattle(userId, battleId);
      if (existingVote) {
        return res.status(400).json({ message: "You have already voted in this battle" });
      }

      // Get user subscription tier for voting power
      const user = await storage.getUser(userId);
      let votingPower = 1;
      if (user?.subscriptionTier === 'super') votingPower = 2;
      if (user?.subscriptionTier === 'legacy') votingPower = 5;

      // Create the vote
      const vote = await storage.createVote({
        userId,
        battleId,
        goatId,
        votingPower,
      });

      // Update battle vote counts
      const votes = await storage.getBattleVotes(battleId);
      const battle = await storage.getBattle(battleId);
      
      if (battle) {
        const goat1Votes = votes
          .filter(v => v.goatId === battle.goat1Id)
          .reduce((sum, v) => sum + (v.votingPower || 1), 0);
        const goat2Votes = votes
          .filter(v => v.goatId === battle.goat2Id)
          .reduce((sum, v) => sum + (v.votingPower || 1), 0);
        
        await storage.updateBattleVotes(battleId, goat1Votes, goat2Votes);
      }

      res.json({ vote, votingPower });
    } catch (error) {
      console.error("Error creating vote:", error);
      res.status(500).json({ message: "Failed to create vote" });
    }
  });

  app.get('/api/battles/:battleId/user-vote', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { battleId } = req.params;
      
      const vote = await storage.getUserVoteForBattle(userId, battleId);
      res.json({ vote });
    } catch (error) {
      console.error("Error fetching user vote:", error);
      res.status(500).json({ message: "Failed to fetch user vote" });
    }
  });

  // Impact routes
  app.get('/api/impact/programs', async (req, res) => {
    try {
      const programs = await storage.getAllImpactPrograms();
      res.json(programs);
    } catch (error) {
      console.error("Error fetching impact programs:", error);
      res.status(500).json({ message: "Failed to fetch impact programs" });
    }
  });

  app.get('/api/impact/stats', async (req, res) => {
    try {
      const stats = await storage.getImpactStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching impact stats:", error);
      res.status(500).json({ message: "Failed to fetch impact stats" });
    }
  });

  // Stripe subscription routes
  if (stripe) {
    app.post('/api/create-subscription', isAuthenticated, async (req: any, res) => {
      try {
        const userId = req.user.claims.sub;
        const { tier } = req.body; // fan, super, or legacy
        
        const user = await storage.getUser(userId);
        if (!user?.email) {
          return res.status(400).json({ message: "User email required for subscription" });
        }

        // If user already has a subscription, return existing
        if (user.stripeSubscriptionId) {
          const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
          const invoice = await stripe.invoices.retrieve(subscription.latest_invoice as string, {
            expand: ['payment_intent']
          });
          
          return res.json({
            subscriptionId: subscription.id,
            clientSecret: (invoice as any).payment_intent?.client_secret || null,
          });
        }

        // Create Stripe customer if needed
        let customerId = user.stripeCustomerId;
        if (!customerId) {
          const customer = await stripe.customers.create({
            email: user.email,
            name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
          });
          customerId = customer.id;
        }

        // Price mapping (these would need to be created in Stripe Dashboard)
        const priceMap = {
          fan: process.env.STRIPE_FAN_PRICE_ID || 'price_fan_15_monthly',
          super: process.env.STRIPE_SUPER_PRICE_ID || 'price_super_45_monthly', 
          legacy: process.env.STRIPE_LEGACY_PRICE_ID || 'price_legacy_150_monthly',
        };

        const priceId = priceMap[tier as keyof typeof priceMap];
        if (!priceId) {
          return res.status(400).json({ message: "Invalid subscription tier" });
        }

        // Create subscription
        const subscription = await stripe.subscriptions.create({
          customer: customerId,
          items: [{ price: priceId }],
          payment_behavior: 'default_incomplete',
          expand: ['latest_invoice.payment_intent'],
        });

        // Update user with Stripe info
        await storage.updateUserStripeInfo(userId, customerId, subscription.id);
        await storage.updateUserSubscription(userId, tier, 'active');

        const invoice = subscription.latest_invoice as any;
        res.json({
          subscriptionId: subscription.id,
          clientSecret: invoice.payment_intent.client_secret,
        });

      } catch (error: any) {
        console.error("Error creating subscription:", error);
        res.status(400).json({ message: error.message });
      }
    });

    // Stripe webhook for subscription updates
    app.post('/api/stripe/webhook', async (req, res) => {
      const sig = req.headers['stripe-signature'] as string;
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
      
      if (!webhookSecret) {
        return res.status(400).json({ message: "Webhook secret not configured" });
      }

      try {
        const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
        
        switch (event.type) {
          case 'customer.subscription.updated':
          case 'customer.subscription.deleted':
            const subscription = event.data.object as any;
            // Update user subscription status in database
            // This would require looking up user by stripeSubscriptionId
            break;
        }
        
        res.json({ received: true });
      } catch (error: any) {
        console.error("Webhook error:", error);
        res.status(400).json({ message: error.message });
      }
    });
  } else {
    // Provide mock endpoints when Stripe is not configured
    app.post('/api/create-subscription', (req, res) => {
      res.status(503).json({ 
        message: "Stripe not configured. Please add STRIPE_SECRET_KEY to environment variables." 
      });
    });
  }

  const httpServer = createServer(app);
  return httpServer;
}
