import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import MembershipTiers from "@/components/ui/membership-tiers";
import BattleVoting from "@/components/ui/battle-voting";
import GoatGrid from "@/components/ui/goat-grid";
import ImpactDashboard from "@/components/ui/impact-dashboard";

export default function Home() {
  const { user } = useAuth();
  const [selectedSport, setSelectedSport] = useState("all");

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
              <div className="text-sm text-gray-400">
                Welcome, {user?.firstName || user?.email}!
              </div>
              <Button 
                variant="outline"
                onClick={() => window.location.href = '/api/logout'}
              >
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Welcome Section */}
      <section className="py-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4 goat-text-gradient">
            Welcome to the GOAT Movement! 🐐
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Ready to vote and make an impact?
          </p>
          {!user?.subscriptionTier && (
            <p className="text-lg text-goat-gold mb-4">
              ⚡ Start your free trial to unlock full voting power!
            </p>
          )}
        </div>
      </section>

      {/* Active Battle */}
      <section id="battles" className="py-16 navy-card-dark">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-4xl font-bold mb-4">🔥 Vote in Today's Battle</h3>
            <p className="text-gray-400 text-lg">Your vote makes a difference</p>
            {user?.subscriptionTier && (
              <p className="text-goat-green mt-2">
                Your {user.subscriptionTier} membership gives you {
                  user.subscriptionTier === 'super' ? '2x' : 
                  user.subscriptionTier === 'legacy' ? '5x' : '1x'
                } voting power!
              </p>
            )}
          </div>
          <BattleVoting />
        </div>
      </section>

      {/* Membership Status/Upgrade */}
      {!user?.subscriptionTier && (
        <section id="membership" className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h3 className="text-4xl font-bold mb-4">Upgrade Your GOAT Status</h3>
              <p className="text-gray-400 text-lg">Unlock exclusive features and maximize your impact</p>
            </div>
            <MembershipTiers />
          </div>
        </section>
      )}

      {/* GOAT Database */}
      <section id="goats" className="py-16 navy-card-dark">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-4xl font-bold mb-4">Explore the GOATs</h3>
            <p className="text-gray-400 text-lg">Discover legendary athletes across all sports</p>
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
    </div>
  );
}
