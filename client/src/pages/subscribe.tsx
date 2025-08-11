import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useParams } from 'wouter';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, Trophy, Star } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

// Load Stripe
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  console.error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || '');

const SubscribeForm = ({ tier }: { tier: string }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!stripe || !elements) {
      setIsSubmitting(false);
      return;
    }

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin,
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Welcome to G.O.A.T Nation!",
        description: "Your subscription is now active!",
      });
      window.location.href = '/';
    }

    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || isSubmitting}
        className="w-full goat-gradient hover:opacity-90 text-lg py-3"
      >
        {isSubmitting ? 'Processing...' : `Subscribe to ${tier.charAt(0).toUpperCase() + tier.slice(1)}`}
      </Button>
    </form>
  );
};

export default function Subscribe() {
  const params = useParams();
  const tier = params.tier || 'fan';
  const [clientSecret, setClientSecret] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const tierInfo = {
    fan: { price: '$15', icon: Trophy, color: 'text-goat-green', badgeColor: '#22c55e' },
    super: { price: '$25', icon: Crown, color: 'text-goat-purple', badgeColor: '#8b5cf6' },
    legacy: { price: '$45', icon: Star, color: 'text-goat-gold', badgeColor: '#fbbf24' },
  };

  const currentTier = tierInfo[tier as keyof typeof tierInfo] || tierInfo.fan;

  useEffect(() => {
    // Create subscription intent
    apiRequest("POST", "/api/create-subscription", { tier })
      .then((res) => res.json())
      .then((data) => {
        setClientSecret(data.clientSecret);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error('Error creating subscription:', error);
        
        if (isUnauthorizedError(error)) {
          toast({
            title: "Unauthorized",
            description: "You are logged out. Logging in again...",
            variant: "destructive",
          });
          setTimeout(() => {
            window.location.href = "/api/login";
          }, 500);
          return;
        }

        setError(error.message || 'Failed to initialize subscription');
        setIsLoading(false);
      });
  }, [tier, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[var(--navy-deep)] via-[var(--navy-dark)] to-[var(--navy-medium)] text-white">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto text-center">
            <div className="animate-spin w-8 h-8 border-4 border-goat-purple border-t-transparent rounded-full mx-auto" />
            <p className="mt-4 text-gray-300">Preparing your subscription...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[var(--navy-deep)] via-[var(--navy-dark)] to-[var(--navy-medium)] text-white">
        <div className="container mx-auto px-4 py-16">
          <Card className="max-w-md mx-auto navy-card">
            <CardHeader>
              <CardTitle className="text-center text-red-400">Subscription Error</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-300 mb-4">{error}</p>
              <Button onClick={() => window.location.href = '/'}>
                Return Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[var(--navy-deep)] via-[var(--navy-dark)] to-[var(--navy-medium)] text-white">
        <div className="container mx-auto px-4 py-16">
          <Card className="max-w-md mx-auto navy-card">
            <CardContent className="text-center p-8">
              <p className="text-gray-300">Unable to initialize subscription. Please try again.</p>
              <Button onClick={() => window.location.href = '/'} className="mt-4">
                Return Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--navy-deep)] via-[var(--navy-dark)] to-[var(--navy-medium)] text-white">
      {/* Header */}
      <header className="navy-card-dark border-b border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-3xl">🐐</span>
              <h1 className="text-2xl font-bold goat-text-gradient">
                G.O.A.T Nation
              </h1>
            </div>
            <Button 
              variant="outline"
              onClick={() => window.location.href = '/'}
            >
              Back to Home
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <currentTier.icon className={`w-16 h-16 mx-auto mb-4 ${currentTier.color}`} />
            <h2 className="text-4xl font-bold mb-2">Subscribe to {tier.charAt(0).toUpperCase() + tier.slice(1)}</h2>
            <p className="text-2xl font-bold text-gray-300">{currentTier.price}/month</p>
            <p className="text-gray-400 mt-2">7-day free trial • Cancel anytime</p>
            
            {/* Badge Preview */}
            <div className="mt-6 p-6 navy-card rounded-lg max-w-sm mx-auto">
              <h4 className="text-sm font-semibold text-gray-300 mb-4 text-center">Includes Your G.O.A.T Badge</h4>
              
              <div className="relative flex justify-center">
                {/* Main Badge Circle */}
                <div 
                  className="inline-flex items-center justify-center w-28 h-28 rounded-full relative"
                  style={{ backgroundColor: currentTier.badgeColor }}
                >
                  {/* G.O.A.T NATION text at top */}
                  <div className="absolute top-2 left-1/2 transform -translate-x-1/2">
                    <span className="text-[9px] font-bold text-black opacity-80">G.O.A.T NATION</span>
                  </div>
                  
                  {/* Center goat emoji */}
                  <span className="text-3xl mb-1">🐐</span>
                  
                  {/* Tier name at bottom */}
                  <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2">
                    <span className="text-xs font-bold text-black">Your G.O.A.T</span>
                  </div>
                </div>
              </div>
              
              {/* Member info below badge */}
              <div className="mt-4 text-center">
                <div className="text-sm text-gray-300 mb-1 flex items-center justify-center">
                  <span className="mr-1">🏆</span> Your Name
                </div>
                <div className="text-xs text-gray-400 mb-1">
                  Member since {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </div>
                <div className="text-xs text-gray-400">ID: #{tier.toLowerCase()}001</div>
              </div>
              
              <div className="mt-4 text-center">
                <p className="text-xs text-gray-400 leading-relaxed">
                  Download your personalized badge after subscription to show your G.O.A.T support on social media!
                </p>
              </div>
            </div>
          </div>

          <Card className="navy-card max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="text-center">Complete Your Subscription</CardTitle>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <SubscribeForm tier={tier} />
              </Elements>
            </CardContent>
          </Card>

          <div className="text-center mt-8 text-sm text-gray-400">
            <p>🔒 Secure payment processing by Stripe</p>
            <p className="mt-2">By subscribing, you agree to our Terms of Service and Privacy Policy</p>
          </div>
        </div>
      </div>
    </div>
  );
}
