import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Trophy, Crown, Star, Download } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const tiers = [
  {
    id: 'fan',
    name: 'Fan',
    price: '$15',
    icon: Trophy,
    color: 'text-goat-green',
    bgColor: 'bg-goat-green',
    badgeColor: '#22c55e',
    features: [
      'Daily GOAT battles',
      'Basic voting rights',
      'Impact tracking',
      'Mobile app access',
      'Fan G.O.A.T badge'
    ]
  },
  {
    id: 'super',
    name: 'Super',
    price: '$25',
    icon: Crown,
    color: 'text-goat-purple',
    bgColor: 'bg-goat-purple',
    badgeColor: '#8b5cf6',
    popular: true,
    features: [
      'Everything in Fan',
      '2x voting power',
      'Exclusive battles',
      'GOAT leaderboard',
      'Monthly impact reports',
      'Super G.O.A.T badge'
    ]
  },
  {
    id: 'legacy',
    name: 'Legacy',
    price: '$45',
    icon: Star,
    color: 'text-goat-gold',
    bgColor: 'bg-goat-gold',
    badgeColor: '#fbbf24',
    features: [
      'Everything in Super',
      '5x voting power',
      'Create custom battles',
      'VIP community access',
      'Direct impact allocation',
      'Legacy G.O.A.T badge'
    ]
  }
];

// G.O.A.T Badge Preview Component
const GOATBadgePreview = ({ tier }: { tier: any }) => (
  <div className="mb-6 p-4 navy-card rounded-lg">
    <div className="text-center mb-3">
      <h4 className="text-sm font-semibold text-gray-300 mb-2">Your G.O.A.T Badge</h4>
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full" style={{ backgroundColor: tier.badgeColor }}>
        <span className="text-2xl">🐐</span>
      </div>
      <div className="mt-2">
        <div className="text-xs font-bold text-white">{tier.name.toUpperCase()}</div>
        <div className="text-xs text-gray-300">G.O.A.T NATION</div>
      </div>
    </div>
    <div className="flex items-center justify-center">
      <Button
        variant="outline"
        size="sm"
        className="text-xs"
        onClick={() => {
          // This would trigger badge download functionality
          alert('Badge download will be available after subscription!');
        }}
      >
        <Download className="w-3 h-3 mr-1" />
        Preview Download
      </Button>
    </div>
  </div>
);

export default function MembershipTiers() {
  const { isAuthenticated } = useAuth();

  const handleSelectTier = (tierId: string) => {
    if (!isAuthenticated) {
      // Redirect to login first
      window.location.href = '/api/login';
      return;
    }
    
    // Navigate to subscription page
    window.location.href = `/subscribe/${tierId}`;
  };

  return (
    <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
      {tiers.map((tier) => {
        const Icon = tier.icon;
        
        return (
          <Card 
            key={tier.id} 
            className={`navy-card hover:border-opacity-50 transition-all relative ${
              tier.popular ? 'border-2 border-goat-purple' : 'hover:border-gray-500'
            }`}
          >
            {tier.popular && (
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-goat-purple text-white px-4 py-2">
                  POPULAR
                </Badge>
              </div>
            )}
            
            <CardHeader className="text-center pb-4">
              <Icon className={`w-12 h-12 mx-auto mb-4 ${tier.color}`} />
              <CardTitle className="text-2xl mb-2">{tier.name}</CardTitle>
              <div className={`text-4xl font-black mb-2 ${tier.color}`}>
                {tier.price}
              </div>
              <div className="text-gray-400">/month</div>
            </CardHeader>
            
            <CardContent className="pt-0">
              <GOATBadgePreview tier={tier} />
              
              <ul className="space-y-4 mb-8">
                {tier.features.map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <Check className={`w-5 h-5 mr-3 ${tier.color}`} />
                    <span className="text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                onClick={() => handleSelectTier(tier.id)}
                className={`w-full ${tier.bgColor} ${
                  tier.id === 'legacy' ? 'text-black hover:opacity-90' : 'text-white hover:opacity-90'
                } transition-all font-bold`}
              >
                Choose {tier.name}
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}