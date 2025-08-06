import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Crown, Clock, Users } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { BattleWithGoats, User } from "@shared/schema";

export default function BattleVoting() {
  const { user, isAuthenticated } = useAuth();
  const typedUser = user as User | undefined;
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: battles, isLoading } = useQuery({
    queryKey: ["/api/battles"],
    staleTime: 30000, // 30 seconds
  });

  // Get the first active battle
  const activeBattle = (battles as BattleWithGoats[])?.[0];

  const { data: userVoteData } = useQuery({
    queryKey: ["/api/battles", activeBattle?.id, "user-vote"],
    enabled: !!activeBattle?.id && isAuthenticated,
    staleTime: 30000,
  });

  const userVote = userVoteData?.vote;

  const voteMutation = useMutation({
    mutationFn: async ({ battleId, goatId }: { battleId: string; goatId: string }) => {
      const response = await apiRequest("POST", `/api/battles/${battleId}/vote`, { goatId });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Vote Cast!",
        description: "Your vote has been recorded successfully.",
      });
      // Invalidate and refetch battle data
      queryClient.invalidateQueries({ queryKey: ["/api/battles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/battles", activeBattle?.id, "user-vote"] });
    },
    onError: (error) => {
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
      
      toast({
        title: "Vote Failed",
        description: error.message || "Failed to cast vote",
        variant: "destructive",
      });
    },
  });

  const handleVote = (goatId: string) => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to vote",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
      return;
    }

    if (!activeBattle) return;

    voteMutation.mutate({
      battleId: activeBattle.id,
      goatId,
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto">
        <Card className="navy-card">
          <CardContent className="p-8 text-center">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-700 rounded w-1/3 mx-auto"></div>
              <div className="h-32 bg-gray-700 rounded"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!activeBattle) {
    return (
      <div className="max-w-6xl mx-auto">
        <Card className="navy-card">
          <CardContent className="p-8 text-center">
            <h4 className="text-2xl font-bold mb-4">No Active Battles</h4>
            <p className="text-gray-400">Check back later for epic G.O.A.T showdowns!</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalVotes = activeBattle.totalVotes || 0;
  const goat1Votes = activeBattle.goat1Votes || 0;
  const goat2Votes = activeBattle.goat2Votes || 0;
  const goat1Percentage = totalVotes > 0 ? (goat1Votes / totalVotes) * 100 : 0;
  const goat2Percentage = totalVotes > 0 ? (goat2Votes / totalVotes) * 100 : 0;

  // Calculate voting power
  const votingPower = typedUser?.subscriptionTier === 'super' ? 2 : 
                     typedUser?.subscriptionTier === 'legacy' ? 5 : 1;

  return (
    <div className="max-w-6xl mx-auto">
      <Card className="navy-card overflow-hidden">
        <CardHeader className="goat-gradient p-6 text-center">
          <h4 className="text-2xl font-bold mb-2">{activeBattle.title}</h4>
          <div className="text-sm text-white/80">
            Ends in: <span className="font-semibold">23:45:12</span> {/* Mock countdown */}
          </div>
        </CardHeader>

        <div className="grid md:grid-cols-2 gap-0">
          {/* G.O.A.T 1 */}
          <div className="p-8 border-r border-gray-700 hover:bg-[var(--navy-dark)]/50 transition-colors">
            <div className="text-center">
              <div className="w-32 h-32 rounded-full mx-auto mb-6 bg-gradient-to-br from-goat-gold to-yellow-600 flex items-center justify-center text-4xl font-bold text-black">
                {activeBattle.goat1.name.split(' ').map(n => n[0]).join('')}
              </div>
              <h5 className="text-2xl font-bold mb-2">{activeBattle.goat1.name}</h5>
              <p className="text-gray-400 mb-4">{activeBattle.goat1.description}</p>
              
              {/* Vote Progress */}
              <div className="mb-6">
                <div className="flex justify-between mb-2">
                  <span className="font-semibold">Votes</span>
                  <span className="text-goat-gold">{goat1Votes}</span>
                </div>
                <Progress value={goat1Percentage} className="h-3 mb-2" />
                <div className="text-right text-sm text-gray-400">
                  {goat1Percentage.toFixed(1)}%
                </div>
              </div>

              <Button
                onClick={() => handleVote(activeBattle.goat1.id)}
                disabled={!!userVote || voteMutation.isPending}
                className={`w-full font-bold py-3 transition-colors ${
                  userVote?.goatId === activeBattle.goat1.id
                    ? "goat-gold-gradient text-black"
                    : "bg-goat-gold hover:bg-yellow-500 text-black"
                } ${!!userVote ? "opacity-50" : ""}`}
              >
                <Crown className="w-5 h-5 mr-2" />
                {userVote?.goatId === activeBattle.goat1.id 
                  ? "✓ Voted!" 
                  : `Vote ${activeBattle.goat1.name.split(' ')[0]}`
                }
              </Button>
            </div>
          </div>

          {/* G.O.A.T 2 */}
          <div className="p-8 hover:bg-[var(--navy-dark)]/50 transition-colors">
            <div className="text-center">
              <div className="w-32 h-32 rounded-full mx-auto mb-6 bg-gradient-to-br from-goat-purple to-purple-600 flex items-center justify-center text-4xl font-bold text-white">
                {activeBattle.goat2.name.split(' ').map(n => n[0]).join('')}
              </div>
              <h5 className="text-2xl font-bold mb-2">{activeBattle.goat2.name}</h5>
              <p className="text-gray-400 mb-4">{activeBattle.goat2.description}</p>
              
              {/* Vote Progress */}
              <div className="mb-6">
                <div className="flex justify-between mb-2">
                  <span className="font-semibold">Votes</span>
                  <span className="text-goat-purple">{goat2Votes}</span>
                </div>
                <Progress value={goat2Percentage} className="h-3 mb-2" />
                <div className="text-right text-sm text-gray-400">
                  {goat2Percentage.toFixed(1)}%
                </div>
              </div>

              <Button
                onClick={() => handleVote(activeBattle.goat2.id)}
                disabled={!!userVote || voteMutation.isPending}
                className={`w-full font-bold py-3 transition-colors ${
                  userVote?.goatId === activeBattle.goat2.id
                    ? "bg-goat-purple text-white"
                    : "bg-goat-purple hover:bg-purple-600 text-white"
                } ${!!userVote ? "opacity-50" : ""}`}
              >
                <Crown className="w-5 h-5 mr-2" />
                {userVote?.goatId === activeBattle.goat2.id 
                  ? "✓ Voted!" 
                  : `Vote ${activeBattle.goat2.name.split(' ')[0]}`
                }
              </Button>
            </div>
          </div>
        </div>

        <div className="navy-card-dark p-6 text-center border-t border-gray-700">
          <div className="flex justify-center items-center space-x-6 text-sm">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-gray-400" />
              <span className="text-white font-semibold">{totalVotes}</span>
              <span className="text-gray-400">Total Votes</span>
            </div>
            {isAuthenticated && (
              <div className="flex items-center space-x-2">
                <Crown className="w-4 h-4 text-goat-gold" />
                <span className="text-goat-gold font-semibold">{votingPower}x</span>
                <span className="text-gray-400">Your Power</span>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-2">Every vote contributes $0.10 to youth sports programs</p>
        </div>
      </Card>
    </div>
  );
}