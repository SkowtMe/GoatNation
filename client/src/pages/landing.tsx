import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Trophy, Star, Target, Heart, Users, DollarSign, MapPin } from "lucide-react";
import MembershipTiers from "@/components/ui/membership-tiers";
import BattleVoting from "@/components/ui/battle-voting";
import GoatGrid from "@/components/ui/goat-grid";
import ImpactDashboard from "@/components/ui/impact-dashboard";

export default function Landing() {
  const [selectedSport, setSelectedSport] = useState("all");

  const { data: impactStats } = useQuery({
    queryKey: ["/api/impact/stats"],
    staleTime: 60000, // 1 minute
  });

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
            <nav className="hidden md:flex items-center space-x-6">
              <a href="#battles" className="hover:text-goat-purple transition-colors">Battles</a>
              <a href="#goats" className="hover:text-goat-purple transition-colors">GOATs</a>
              <a href="#impact" className="hover:text-goat-purple transition-colors">Impact</a>
              <a href="#membership" className="hover:text-goat-purple transition-colors">Membership</a>
            </nav>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => window.location.href = '/api/login'}
                className="bg-goat-purple hover:bg-purple-600"
              >
                Sign Up
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 text-center">
          <div className="mb-8">
            <h2 className="text-5xl lg:text-7xl font-black mb-4 goat-text-gradient">
              🐐 Join the GOAT Movement 🐐
            </h2>
            <p className="text-xl lg:text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
              Vote for the Greatest Of All Time. Fund youth sports programs. Build the ultimate GOAT legacy together.
            </p>
          </div>
          
          {/* Impact Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
            <Card className="navy-card">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-goat-green mb-2">
                  {impactStats?.totalMembers?.toLocaleString() || "0"}
                </div>
                <div className="text-gray-400">Active Members</div>
              </CardContent>
            </Card>
            <Card className="navy-card">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-goat-gold mb-2">
                  ${impactStats?.totalFunded?.toLocaleString() || "0"}
                </div>
                <div className="text-gray-400">Programs Funded</div>
              </CardContent>
            </Card>
            <Card className="navy-card">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold text-goat-purple mb-2">
                  {impactStats?.totalPrograms || "0"}
                </div>
                <div className="text-gray-400">Programs Supported</div>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Button 
              size="lg" 
              className="goat-gradient hover:opacity-90 transform hover:scale-105 transition-all text-lg px-8 py-4"
              onClick={() => window.location.href = '/api/login'}
            >
              Start Your Journey
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-gray-600 hover:border-goat-purple text-lg px-8 py-4"
            >
              Watch Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Active Battle */}
      <section id="battles" className="py-16 navy-card-dark">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-4xl font-bold mb-4">🔥 Today's Epic Battle</h3>
            <p className="text-gray-400 text-lg">Vote for your GOAT and see real-time results</p>
          </div>
          <BattleVoting />
        </div>
      </section>

      {/* Membership Tiers */}
      <section id="membership" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-4xl font-bold mb-4">Choose Your GOAT Status</h3>
            <p className="text-gray-400 text-lg">Unlock exclusive features and maximize your impact</p>
          </div>
          <MembershipTiers />
          <div className="text-center mt-12">
            <p className="text-gray-400">All memberships include 7-day free trial • Cancel anytime</p>
          </div>
        </div>
      </section>

      {/* GOAT Database */}
      <section id="goats" className="py-16 navy-card-dark">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-4xl font-bold mb-4">Meet the GOATs</h3>
            <p className="text-gray-400 text-lg">50+ legendary athletes across all sports</p>
          </div>

          {/* Sport Categories */}
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {['all', 'basketball', 'football', 'soccer', 'tennis', 'baseball'].map((sport) => (
              <Button
                key={sport}
                variant={selectedSport === sport ? "default" : "outline"}
                className={selectedSport === sport ? "bg-goat-purple" : ""}
                onClick={() => setSelectedSport(sport)}
              >
                {sport.charAt(0).toUpperCase() + sport.slice(1)} {sport === 'all' ? 'Sports' : ''}
              </Button>
            ))}
          </div>

          <GoatGrid sport={selectedSport} />
        </div>
      </section>

      {/* Impact Dashboard */}
      <section id="impact" className="py-16">
        <ImpactDashboard />
      </section>

      {/* Call to Action */}
      <section className="py-16 goat-gradient">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-4xl lg:text-5xl font-bold mb-4">Ready to Join the Movement?</h3>
          <p className="text-xl mb-8 opacity-90">Vote for GOATs. Fund dreams. Build legacies.</p>
          
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Button 
              size="lg"
              className="bg-white text-goat-purple hover:bg-gray-100 transform hover:scale-105 transition-all text-lg px-8 py-4"
              onClick={() => window.location.href = '/api/login'}
            >
              <Crown className="w-5 h-5 mr-2" />
              Start Free Trial
            </Button>
            <Button 
              size="lg"
              variant="outline" 
              className="border-2 border-white text-white hover:bg-white hover:text-goat-purple text-lg px-8 py-4"
            >
              <Target className="w-5 h-5 mr-2" />
              Watch How It Works
            </Button>
          </div>

          <p className="text-sm opacity-75 mt-6">7-day free trial • No credit card required • Cancel anytime</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="navy-card-deep border-t border-gray-700 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <span className="text-3xl">🐐</span>
                <h4 className="text-xl font-bold">G.O.A.T Nation</h4>
              </div>
              <p className="text-gray-400 mb-4">Celebrating greatness while making a difference in youth sports.</p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-goat-purple transition-colors">
                  <Users className="w-5 h-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-goat-purple transition-colors">
                  <Heart className="w-5 h-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-goat-purple transition-colors">
                  <Star className="w-5 h-5" />
                </a>
              </div>
            </div>

            <div>
              <h5 className="font-semibold mb-4">Platform</h5>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#" className="hover:text-white transition-colors">GOAT Database</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Battle History</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Mobile App</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-semibold mb-4">Impact</h5>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Our Mission</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Impact Reports</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Partner Programs</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Success Stories</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-semibold mb-4">Support</h5>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-700 mt-8 pt-8 text-center">
            <p className="text-gray-400">&copy; 2024 G.O.A.T Nation. All rights reserved. Built with ❤️ for sports fans everywhere.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
