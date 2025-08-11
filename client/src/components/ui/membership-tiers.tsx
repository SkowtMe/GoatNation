import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Trophy, Crown, Star, Download } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Goat } from "@shared/schema";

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
      <div className="relative">
        {/* Main Badge Circle */}
        <div 
          className="inline-flex items-center justify-center w-24 h-24 rounded-full relative mx-auto"
          style={{ backgroundColor: tier.badgeColor }}
        >
          {/* G.O.A.T NATION text at top */}
          <div className="absolute top-2 left-1/2 transform -translate-x-1/2">
            <span className="text-[8px] font-bold text-black opacity-80">G.O.A.T NATION</span>
          </div>
          
          {/* Center goat emoji */}
          <span className="text-2xl mb-1">🐐</span>
          
          {/* Tier name at bottom */}
          <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2">
            <span className="text-[10px] font-bold text-black">Your G.O.A.T</span>
          </div>
        </div>
        
        {/* Member info below badge */}
        <div className="mt-3 text-center">
          <div className="text-xs text-gray-300 mb-1">🏆 Your Name</div>
          <div className="text-[10px] text-gray-400">
            Member since {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </div>
          <div className="text-[10px] text-gray-400">ID: #{tier.name.toLowerCase()}001</div>
        </div>
      </div>
    </div>
    
    <div className="flex items-center justify-center space-x-2">
      <Button
        variant="outline"
        size="sm"
        className="text-xs"
        onClick={() => {
          alert('Badge download will be available after subscription!');
        }}
      >
        <Download className="w-3 h-3 mr-1" />
        Preview Download
      </Button>
    </div>
    
    <div className="mt-3 text-center">
      <p className="text-[10px] text-gray-500">
        Download your badge to show G.O.A.T support on social media!
      </p>
    </div>
  </div>
);

export default function MembershipTiers() {
  const { isAuthenticated } = useAuth();
  const [selectedTier, setSelectedTier] = useState('fan');
  const [selectedGoat, setSelectedGoat] = useState('');
  const [userName, setUserName] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');

  // Fetch GOATs from database
  const { data: goats = [] } = useQuery<Goat[]>({
    queryKey: ['goats'],
    queryFn: async () => {
      const response = await fetch('/api/goats');
      if (!response.ok) throw new Error('Failed to fetch GOATs');
      return response.json();
    }
  });

  const countries = [
    { code: 'us', name: 'United States', flag: '🇺🇸' },
    { code: 'uk', name: 'United Kingdom', flag: '🇬🇧' },
    { code: 'ca', name: 'Canada', flag: '🇨🇦' },
    { code: 'au', name: 'Australia', flag: '🇦🇺' },
    { code: 'de', name: 'Germany', flag: '🇩🇪' },
    { code: 'fr', name: 'France', flag: '🇫🇷' },
    { code: 'es', name: 'Spain', flag: '🇪🇸' },
    { code: 'it', name: 'Italy', flag: '🇮🇹' },
    { code: 'br', name: 'Brazil', flag: '🇧🇷' },
    { code: 'ar', name: 'Argentina', flag: '🇦🇷' },
    { code: 'mx', name: 'Mexico', flag: '🇲🇽' },
    { code: 'jp', name: 'Japan', flag: '🇯🇵' },
    { code: 'kr', name: 'South Korea', flag: '🇰🇷' },
    { code: 'in', name: 'India', flag: '🇮🇳' },
    { code: 'cn', name: 'China', flag: '🇨🇳' },
    { code: 'nl', name: 'Netherlands', flag: '🇳🇱' },
    { code: 'be', name: 'Belgium', flag: '🇧🇪' },
    { code: 'pt', name: 'Portugal', flag: '🇵🇹' },
    { code: 'se', name: 'Sweden', flag: '🇸🇪' },
    { code: 'no', name: 'Norway', flag: '🇳🇴' },
    { code: 'dk', name: 'Denmark', flag: '🇩🇰' },
    { code: 'fi', name: 'Finland', flag: '🇫🇮' },
    { code: 'ch', name: 'Switzerland', flag: '🇨🇭' },
    { code: 'at', name: 'Austria', flag: '🇦🇹' },
    { code: 'pl', name: 'Poland', flag: '🇵🇱' },
    { code: 'cz', name: 'Czech Republic', flag: '🇨🇿' },
    { code: 'hu', name: 'Hungary', flag: '🇭🇺' },
    { code: 'gr', name: 'Greece', flag: '🇬🇷' },
    { code: 'tr', name: 'Turkey', flag: '🇹🇷' },
    { code: 'ru', name: 'Russia', flag: '🇷🇺' },
    { code: 'za', name: 'South Africa', flag: '🇿🇦' },
    { code: 'eg', name: 'Egypt', flag: '🇪🇬' },
    { code: 'ng', name: 'Nigeria', flag: '🇳🇬' },
    { code: 'ke', name: 'Kenya', flag: '🇰🇪' },
    { code: 'ma', name: 'Morocco', flag: '🇲🇦' },
    { code: 'th', name: 'Thailand', flag: '🇹🇭' },
    { code: 'vn', name: 'Vietnam', flag: '🇻🇳' },
    { code: 'ph', name: 'Philippines', flag: '🇵🇭' },
    { code: 'my', name: 'Malaysia', flag: '🇲🇾' },
    { code: 'sg', name: 'Singapore', flag: '🇸🇬' },
    { code: 'id', name: 'Indonesia', flag: '🇮🇩' },
    { code: 'nz', name: 'New Zealand', flag: '🇳🇿' },
    { code: 'cl', name: 'Chile', flag: '🇨🇱' },
    { code: 'pe', name: 'Peru', flag: '🇵🇪' },
    { code: 'co', name: 'Colombia', flag: '🇨🇴' },
    { code: 've', name: 'Venezuela', flag: '🇻🇪' },
    { code: 'uy', name: 'Uruguay', flag: '🇺🇾' },
    { code: 'ec', name: 'Ecuador', flag: '🇪🇨' },
    { code: 'cr', name: 'Costa Rica', flag: '🇨🇷' },
    { code: 'pa', name: 'Panama', flag: '🇵🇦' },
  ];

  const handleSelectTier = (tierId: string) => {
    if (!isAuthenticated) {
      // Redirect to login first
      window.location.href = '/api/login';
      return;
    }
    
    // Navigate to subscription page
    window.location.href = `/subscribe/${tierId}`;
  };

  const selectedTierData = tiers.find(t => t.id === selectedTier) || tiers[0];
  const selectedGoatData = goats.find(g => g.id === selectedGoat);
  const selectedCountryData = countries.find(c => c.code === selectedCountry);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left side - Form */}
        <div className="space-y-6">
          {/* Your Name */}
          <div>
            <label className="block text-white font-medium mb-3">Your Name</label>
            <input 
              type="text" 
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full p-3 bg-transparent border-2 border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-goat-purple focus:outline-none"
              placeholder="Enter your name"
            />
          </div>

          {/* Your G.O.A.T */}
          <div>
            <label className="block text-white font-medium mb-3">Your G.O.A.T (any athlete/person)</label>
            <select 
              value={selectedGoat}
              onChange={(e) => setSelectedGoat(e.target.value)}
              className="w-full p-3 bg-transparent border-2 border-gray-600 rounded-lg text-white focus:border-goat-purple focus:outline-none"
            >
              <option value="" className="bg-gray-800">Select your G.O.A.T</option>
              {goats.map((goat) => (
                <option key={goat.id} value={goat.id} className="bg-gray-800">
                  {goat.name} - {goat.sport}
                </option>
              ))}
            </select>
            <p className="text-gray-400 text-sm mt-2">Who do you consider the Greatest of All Time?</p>
          </div>

          {/* Your Country */}
          <div>
            <label className="block text-white font-medium mb-3">Your Country</label>
            <select 
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="w-full p-3 bg-transparent border-2 border-gray-600 rounded-lg text-white focus:border-goat-purple focus:outline-none"
            >
              <option value="" className="bg-gray-800">Select your country</option>
              {countries.map((country) => (
                <option key={country.code} value={country.code} className="bg-gray-800">
                  {country.flag} {country.name}
                </option>
              ))}
            </select>
          </div>

          {/* Choose Your Tier */}
          <div>
            <label className="block text-white font-medium mb-4">Choose Your Tier</label>
            <div className="space-y-3">
              {tiers.map((tier) => {
                const Icon = tier.icon;
                return (
                  <div 
                    key={tier.id}
                    onClick={() => setSelectedTier(tier.id)}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedTier === tier.id 
                        ? `border-${tier.color.replace('text-', '')} bg-${tier.color.replace('text-', '')}/10` 
                        : 'border-gray-600 hover:border-gray-500'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Icon className={`w-6 h-6 ${tier.color}`} />
                        <div>
                          <h4 className="text-white font-semibold">{tier.name} G.O.A.T</h4>
                          <p className="text-gray-400 text-sm">{tier.features[0]}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-white font-bold text-lg">{tier.price} <span className="text-sm font-normal">/month</span></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Join Button */}
          <Button 
            onClick={() => handleSelectTier(selectedTier)}
            className="w-full goat-gradient hover:opacity-90 text-lg py-4 mt-8"
            size="lg"
          >
            🐐 Join G.O.A.T Nation & Make Impact
          </Button>
        </div>

        {/* Right side - Badge Preview */}
        <div className="space-y-6">
          {/* Live Badge Preview */}
          <div className="text-center">
            <h3 className="text-white font-semibold mb-4 flex items-center justify-center">
              🐐 Live Badge Preview
            </h3>
            
            {/* Badge Preview */}
            <div className="p-6 navy-card rounded-lg max-w-sm mx-auto">
              <div className="relative flex justify-center mb-4">
                {/* Main Badge Circle */}
                <div 
                  className="w-40 h-40 rounded-full relative flex flex-col justify-center items-center"
                  style={{ backgroundColor: selectedTierData.badgeColor }}
                >
                  {/* G.O.A.T NATION text at top */}
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                    <span className="text-xs font-bold text-black">G.O.A.T NATION</span>
                  </div>
                  
                  {/* Center goat emoji */}
                  <div className="text-4xl mb-2">🐐</div>
                  
                  {/* Your G.O.A.T text */}
                  <div className="text-center">
                    <div className="text-sm font-bold text-black mb-1">Your G.O.A.T</div>
                    
                    {/* Country flag and user name */}
                    <div className="flex items-center justify-center space-x-1 mb-1">
                      {selectedCountryData && <span className="text-sm">{selectedCountryData.flag}</span>}
                      <span className="text-xs font-semibold text-black">
                        {userName || 'Your Name'}
                      </span>
                    </div>
                  </div>
                  
                  {/* Bottom member info */}
                  <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-center">
                    <div className="text-[10px] text-black opacity-75">
                      Member since {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    </div>
                    <div className="text-[10px] text-black opacity-75">
                      ID: #{selectedTier}001
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Your Impact Section */}
          <div className="text-center">
            <h4 className="text-white font-semibold mb-4 flex items-center justify-center">
              🌟 Your Impact
            </h4>
            <div className="p-4 navy-card rounded-lg">
              <p className="text-gray-400 text-sm">
                Select a tier to see your impact
              </p>
              {selectedTier && (
                <div className="mt-4 space-y-2">
                  <div className="text-sm text-gray-300">
                    <span className="font-semibold">{selectedTierData.name} Tier Benefits:</span>
                  </div>
                  <ul className="text-xs text-gray-400 space-y-1">
                    {selectedTierData.features.slice(0, 3).map((feature, index) => (
                      <li key={index} className="flex items-center">
                        <Check className="w-3 h-3 mr-2 text-goat-green" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}