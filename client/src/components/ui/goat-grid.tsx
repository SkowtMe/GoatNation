import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Trophy, Crown, Star } from "lucide-react";
import type { GoatWithStats } from "@shared/schema";

interface GoatGridProps {
  sport: string;
  limit?: number;
}

export default function GoatGrid({ sport, limit }: GoatGridProps) {
  const { data: goats, isLoading } = useQuery({
    queryKey: sport !== 'all' ? ["/api/goats", `sport=${sport}`] : ["/api/goats"],
    staleTime: 60000, // 1 minute
  });

  const typedGoats = goats as GoatWithStats[] | undefined;
  const displayGoats = limit ? typedGoats?.slice(0, limit) : typedGoats;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
        {[...Array(8)].map((_, i) => (
          <Card key={i} className="navy-card">
            <CardContent className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-48 bg-gray-700 rounded"></div>
                <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                <div className="h-3 bg-gray-700 rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!displayGoats || displayGoats.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🤷‍♂️</div>
        <h3 className="text-2xl font-bold mb-2">No GOATs Found</h3>
        <p className="text-gray-400">
          {sport !== 'all' 
            ? `No GOATs found for ${sport}. Try selecting a different sport.`
            : 'No GOATs available right now. Check back later!'
          }
        </p>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 95) return 'text-goat-gold';
    if (score >= 85) return 'text-goat-purple';
    if (score >= 75) return 'text-goat-green';
    return 'text-gray-400';
  };

  const getScoreGradient = (score: number) => {
    if (score >= 95) return 'from-goat-gold to-yellow-600';
    if (score >= 85) return 'from-goat-purple to-purple-600';
    if (score >= 75) return 'from-goat-green to-green-600';
    return 'from-gray-600 to-gray-700';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
      {displayGoats.map((goat: GoatWithStats) => (
        <Card 
          key={goat.id} 
          className="navy-card overflow-hidden hover:border-goat-purple/50 transition-all cursor-pointer transform hover:scale-105"
        >
          {/* GOAT Avatar */}
          <div className={`h-48 bg-gradient-to-br ${getScoreGradient(goat.goatScore || 0)} flex items-center justify-center text-4xl font-bold text-white`}>
            {goat.name.split(' ').map(n => n[0]).join('')}
          </div>
          
          <CardContent className="p-6">
            <h5 className="text-xl font-bold mb-2">{goat.name}</h5>
            <p className="text-gray-400 text-sm mb-3 capitalize">
              {goat.sport} {goat.description && `• ${goat.description}`}
            </p>
            
            <div className="flex justify-between items-center mb-4">
              <span className={`font-semibold ${getScoreColor(goat.goatScore || 0)}`}>
                GOAT Score: {goat.goatScore || 0}
              </span>
              <span className="text-sm text-gray-500 flex items-center">
                <Trophy className="w-3 h-3 mr-1" />
                {goat.championships || 0}
              </span>
            </div>
            
            <div className="mb-4">
              <Progress 
                value={goat.goatScore || 0} 
                className="h-2" 
              />
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="text-center">
                <div className="font-semibold text-goat-green">
                  {goat.totalVotes?.toLocaleString() || '0'}
                </div>
                <div className="text-gray-400 text-xs">Total Votes</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-goat-purple">
                  {goat.winRate || '0.00'}%
                </div>
                <div className="text-gray-400 text-xs">Win Rate</div>
              </div>
            </div>

            {/* Achievements Badge */}
            {goat.goatScore && goat.goatScore >= 95 && (
              <div className="mt-4 text-center">
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-goat-gold text-black">
                  <Crown className="w-3 h-3 mr-1" />
                  LEGENDARY
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      ))}

      {!limit && displayGoats.length >= 12 && (
        <Card className="navy-card flex items-center justify-center p-8 md:col-span-2 lg:col-span-4">
          <div className="text-center">
            <Star className="w-12 h-12 text-goat-gold mx-auto mb-4" />
            <h4 className="text-2xl font-bold mb-2">More GOATs Coming Soon!</h4>
            <p className="text-gray-400 mb-4">We're constantly adding new legendary athletes</p>
            <Button className="goat-gradient">
              Suggest a GOAT
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}