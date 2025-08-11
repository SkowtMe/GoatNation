import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Trophy, Crown, Star, Download } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import type { Goat } from "@shared/schema";

const tiers = [
    {
      id: 'fan',
      name: 'Fan',
      price: '$15/month',
      icon: Trophy,
      color: 'text-goat-green',
      badgeColor: '#22c55e'
    },
    {
      id: 'super',
      name: 'Super',
      price: '$25/month',
      icon: Crown,
      color: 'text-goat-purple',
      badgeColor: '#8b5cf6'
    },
    {
      id: 'legacy',
      name: 'Legacy',
      price: '$45/month',
      icon: Star,
      color: 'text-goat-gold',
      badgeColor: '#fbbf24'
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
  const [showBadgeForm, setShowBadgeForm] = useState(false);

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

  const handleBadgeSubmit = () => {
    // Logic to handle badge creation, potentially calling an API
    console.log("Badge submitted:", { userName, selectedGoat, selectedCountry });
    setShowBadgeForm(false); // Optionally hide form after submission
  };

  const selectedTierData = tiers.find(t => t.id === selectedTier) || tiers[0];
  const selectedGoatData = goats.find(g => g.id === selectedGoat);
  const selectedCountryData = countries.find(c => c.code === selectedCountry);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left side - Stripe Pricing Table or Badge Form */}
        <div className="space-y-6">
          {!showBadgeForm ? (
            <>
              <h2 className="text-3xl font-bold text-white text-center mb-8">Choose Your G.O.A.T Status</h2>

              {/* Stripe Pricing Table */}
              <div className="bg-white rounded-lg p-1">
                <script async src="https://js.stripe.com/v3/pricing-table.js"></script>
                <stripe-pricing-table 
                  pricing-table-id="prctbl_1RurcFQBhWLn8ca5PmuXJ8jz"
                  publishable-key="pk_test_51RQmypQBhWLn8ca5FUmc7NL18nwSdtT92b93pwLIJRn8Yxj4ITU0lxa8O2Ffefekqx63S4bEUMQRQdJQgfuDIUgZ00ET6qDD7X"
                  customer-email={isAuthenticated ? "customer@example.com" : undefined}
                />
              </div>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-white text-center mb-6">Create Your G.O.A.T Badge</h2>

              {/* Badge Form */}
              <div className="space-y-4">
                {/* Your Name */}
                <div>
                  <label className="block text-white font-medium mb-3">Your Name</label>
                  <input 
                    type="text" 
                    value={userName} 
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full p-3 rounded-lg bg-gray-800 border border-gray-600 text-white placeholder-gray-400 focus:border-goat-purple focus:outline-none"
                  />
                </div>

                {/* Your G.O.A.T */}
                <div>
                  <label className="block text-white font-medium mb-3">Your G.O.A.T</label>
                  <select 
                    value={selectedGoat} 
                    onChange={(e) => setSelectedGoat(e.target.value)}
                    className="w-full p-3 rounded-lg bg-gray-800 border border-gray-600 text-white focus:border-goat-purple focus:outline-none"
                  >
                    <option value="" className="bg-gray-800">Select your G.O.A.T</option>
                    {goats.map((goat) => (
                      <option key={goat.id} value={goat.id} className="bg-gray-800">
                        {goat.name} ({goat.sport})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Your Country */}
                <div>
                  <label className="block text-white font-medium mb-3">Your Country</label>
                  <select 
                    value={selectedCountry} 
                    onChange={(e) => setSelectedCountry(e.target.value)}
                    className="w-full p-3 rounded-lg bg-gray-800 border border-gray-600 text-white focus:border-goat-purple focus:outline-none"
                  >
                    <option value="" className="bg-gray-800">Select your country</option>
                    {countries.map((country) => (
                      <option key={country.code} value={country.code} className="bg-gray-800">
                        {country.flag} {country.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Create Badge Button */}
                <button 
                  onClick={handleBadgeSubmit}
                  className="w-full bg-gradient-to-r from-goat-purple to-goat-gold text-white py-4 rounded-lg font-bold text-lg hover:opacity-90 transition-opacity"
                >
                  Create My Badge
                </button>
              </div>
            </>
          )}
        </div>

        {/* Right side - Badge Preview */}
        <div className="space-y-6">
          {/* Badge Preview */}
          <div className="text-center">
            <h4 className="text-white font-semibold mb-6 flex items-center justify-center">
              🏆 Your G.O.A.T Badge Preview
            </h4>

            <div className="p-8 navy-card rounded-lg max-w-sm mx-auto">
              <div className="relative flex justify-center mb-6">
                {/* Main Badge Circle */}
                <div 
                  className="inline-flex flex-col items-center justify-center w-32 h-32 rounded-full relative text-black font-bold"
                  style={{ backgroundColor: '#fbbf24' }}
                >
                  {/* G.O.A.T NATION text at top */}
                  <div className="absolute top-3 left-1/2 transform -translate-x-1/2">
                    <span className="text-[10px] font-bold opacity-80">G.O.A.T NATION</span>
                  </div>

                  {/* Center goat emoji */}
                  <span className="text-4xl mb-2">🐐</span>

                  {/* Your G.O.A.T text */}
                  <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2">
                    <span className="text-xs font-bold">
                      {selectedGoatData ? selectedGoatData.name : 'Your G.O.A.T'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Member info below badge */}
              <div className="space-y-2">
                <div className="flex items-center justify-center text-sm text-gray-300">
                  {selectedCountryData && <span className="mr-2">{selectedCountryData.flag}</span>}
                  <span>{userName || 'Your Name'}</span>
                </div>
                <div className="text-xs text-gray-400">
                  Member since {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </div>
                <div className="text-[10px] text-black opacity-75">
                  ID: #member001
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
              {!showBadgeForm ? (
                <p className="text-gray-400 text-sm">
                  Choose a subscription tier to unlock your G.O.A.T badge and join the community
                </p>
              ) : (
                <div className="space-y-2">
                  <div className="text-sm text-gray-300">
                    <span className="font-semibold">Welcome to G.O.A.T Nation!</span>
                  </div>
                  <p className="text-xs text-gray-400">
                    Complete your badge setup to show your G.O.A.T support on social media
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}