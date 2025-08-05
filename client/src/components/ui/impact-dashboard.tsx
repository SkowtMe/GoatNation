import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Users, DollarSign, MapPin, Heart } from "lucide-react";

interface ImpactStats {
  totalPrograms: number;
  totalFunded: number;
  totalYouthImpacted: number;
  totalMembers: number;
}

interface ImpactProgram {
  id: string;
  name: string;
  location: string;
  description: string;
  amountFunded: string;
  youthImpacted: number;
  status: string;
}

export default function ImpactDashboard() {
  const { data: impactStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/impact/stats"],
    staleTime: 60000, // 1 minute
  });

  const { data: programs, isLoading: programsLoading } = useQuery({
    queryKey: ["/api/impact/programs"],
    staleTime: 30000, // 30 seconds
  });

  const typedStats = impactStats as ImpactStats | undefined;
  const typedPrograms = programs as ImpactProgram[] | undefined;
  const recentPrograms = typedPrograms?.slice(0, 2) || [];

  if (statsLoading) {
    return (
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h3 className="text-4xl font-bold mb-4">💚 Our Impact</h3>
          <p className="text-gray-400 text-lg">Loading impact data...</p>
        </div>
        <div className="animate-pulse grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="navy-card">
              <CardContent className="p-6">
                <div className="h-16 bg-gray-700 rounded mb-2"></div>
                <div className="h-4 bg-gray-700 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4">
      <div className="text-center mb-12">
        <h3 className="text-4xl font-bold mb-4">💚 Our Impact</h3>
        <p className="text-gray-400 text-lg">Every vote and membership directly funds youth sports programs</p>
      </div>

      {/* Impact Stats */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto mb-12">
        <Card className="navy-card text-center">
          <CardContent className="p-6">
            <Trophy className="w-12 h-12 text-goat-green mx-auto mb-4" />
            <div className="text-3xl font-bold text-goat-green mb-2">
              {typedStats?.totalPrograms?.toLocaleString() || '0'}
            </div>
            <div className="text-gray-400">Programs Funded</div>
          </CardContent>
        </Card>

        <Card className="navy-card text-center">
          <CardContent className="p-6">
            <Users className="w-12 h-12 text-goat-gold mx-auto mb-4" />
            <div className="text-3xl font-bold text-goat-gold mb-2">
              {typedStats?.totalYouthImpacted?.toLocaleString() || '0'}
            </div>
            <div className="text-gray-400">Youth Impacted</div>
          </CardContent>
        </Card>

        <Card className="navy-card text-center">
          <CardContent className="p-6">
            <DollarSign className="w-12 h-12 text-goat-purple mx-auto mb-4" />
            <div className="text-3xl font-bold text-goat-purple mb-2">
              ${typedStats?.totalFunded?.toLocaleString() || '0'}
            </div>
            <div className="text-gray-400">Total Raised</div>
          </CardContent>
        </Card>

        <Card className="navy-card text-center">
          <CardContent className="p-6">
            <Heart className="w-12 h-12 text-goat-pink mx-auto mb-4" />
            <div className="text-3xl font-bold text-goat-pink mb-2">
              {typedStats?.totalMembers?.toLocaleString() || '0'}
            </div>
            <div className="text-gray-400">Active Members</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Impact Stories */}
      <Card className="navy-card max-w-6xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">🌟 Recent Impact Stories</CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          {programsLoading ? (
            <div className="animate-pulse space-y-6">
              <div className="h-24 bg-gray-700 rounded"></div>
              <div className="h-24 bg-gray-700 rounded"></div>
            </div>
          ) : recentPrograms.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {recentPrograms.map((program: ImpactProgram) => (
                <Card key={program.id} className="navy-card-dark">
                  <CardContent className="p-6">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 bg-goat-green rounded-full flex items-center justify-center text-black font-bold mr-4">
                        {program.name?.charAt(0) || 'P'}
                      </div>
                      <div>
                        <h5 className="font-semibold">{program.name}</h5>
                        <p className="text-sm text-gray-400 flex items-center">
                          <MapPin className="w-3 h-3 mr-1" />
                          {program.location}
                        </p>
                      </div>
                    </div>
                    <p className="text-gray-300 mb-4">
                      {program.description || `Supporting ${program.youthImpacted} youth athletes with equipment and facilities.`}
                    </p>
                    <div className="flex justify-between items-center">
                      <div className="text-goat-green font-semibold">
                        ${Number(program.amountFunded).toLocaleString()} funded
                      </div>
                      <div className="text-sm text-gray-400">
                        {program.youthImpacted} youth impacted
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Heart className="w-16 h-16 text-goat-pink mx-auto mb-4 opacity-50" />
              <h4 className="text-xl font-bold mb-2">Impact Stories Coming Soon</h4>
              <p className="text-gray-400">
                As our community grows, you'll see real stories from programs we've funded through your votes and memberships.
              </p>
            </div>
          )}
          
          <div className="text-center mt-8">
            <p className="text-sm text-gray-400">
              💡 <strong>How it works:</strong> Every battle vote contributes $0.10 to youth sports programs. 
              Membership fees provide sustained funding for equipment, facilities, and coaching.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}