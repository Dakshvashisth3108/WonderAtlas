import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Loader2, BookOpen, Target, Award, Link as LinkIcon } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";

interface Phase {
  phase_number: number;
  phase_name: string;
  duration_weeks: number;
  learning_objectives: string[];
  resources: Array<{
    type: string;
    title: string;
    url: string;
    description: string;
  }>;
  milestone_project: string;
  success_criteria: string[];
}

interface RoadmapData {
  niche_id: string;
  niche_name: string;
  description: string;
  difficulty_level: string;
  estimated_total_weeks: number;
  phases: Phase[];
  related_niches: string[];
  community_resources: Array<{
    name: string;
    url: string;
    description: string;
  }>;
}

export default function Roadmap() {
  const navigate = useNavigate();
  const { nicheId } = useParams();
  const [roadmapData, setRoadmapData] = useState<RoadmapData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const generateRoadmap = useAction(api.roadmaps.generateRoadmap);
  const getRoadmap = useAction(api.sessions.getRoadmap);
  const saveRoadmap = useAction(api.sessions.saveRoadmap);

  useEffect(() => {
    const loadRoadmap = async () => {
      try {
        const username = localStorage.getItem("skillscape_username");
        if (!username || !nicheId) {
          setError("Missing username or niche ID");
          setIsLoading(false);
          return;
        }

        const cached = await getRoadmap({ username, nicheName: nicheId });
        if (cached) {
          setRoadmapData(cached);
          setIsLoading(false);
          return;
        }

        const interests = localStorage.getItem("skillscape_interests");
        const parsedInterests = interests ? JSON.parse(interests) : [];

        const generated = await generateRoadmap({
          username,
          nicheName: nicheId,
          originalInterests: parsedInterests,
        });

        await saveRoadmap({
          username,
          nicheName: nicheId,
          roadmapData: generated,
        });

        setRoadmapData(generated);
      } catch (err) {
        console.error("Error loading roadmap:", err);
        setError(err instanceof Error ? err.message : "Failed to load roadmap");
      } finally {
        setIsLoading(false);
      }
    };

    loadRoadmap();
  }, [nicheId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !roadmapData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Error Loading Roadmap</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{error || "Roadmap not found"}</p>
            <Button onClick={() => navigate("/explorer")} className="w-full">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Map
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const difficultyColor = {
    beginner: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400",
    intermediate: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400",
    advanced: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400",
  }[roadmapData.difficulty_level] || "bg-gray-100 dark:bg-gray-900/30";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Button
            variant="ghost"
            onClick={() => navigate("/explorer")}
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Map
          </Button>

          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight">
              Your WonderAtlas Roadmap for {roadmapData.niche_name}
            </h1>
            <p className="text-lg text-muted-foreground">{roadmapData.description}</p>
            <div className="flex flex-wrap gap-3">
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${difficultyColor}`}>
                {roadmapData.difficulty_level.charAt(0).toUpperCase() + roadmapData.difficulty_level.slice(1)}
              </div>
              <div className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                ~{roadmapData.estimated_total_weeks} weeks
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="space-y-6 mb-12"
        >
          {roadmapData.phases.map((phase, index) => (
            <motion.div
              key={phase.phase_number}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
            >
              <Card className="border-l-4 border-l-purple-500">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-2xl">
                        Phase {phase.phase_number}: {phase.phase_name}
                      </CardTitle>
                      <CardDescription className="mt-2">
                        Duration: {phase.duration_weeks} weeks
                      </CardDescription>
                    </div>
                    <div className="text-3xl font-bold text-purple-500 opacity-20">
                      {phase.phase_number}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Target className="h-5 w-5 text-blue-500" />
                      <h3 className="font-semibold text-lg">Learning Objectives</h3>
                    </div>
                    <ul className="space-y-2 ml-7">
                      {phase.learning_objectives.map((obj, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex items-start">
                          <span className="mr-3 text-blue-500 font-bold">•</span>
                          {obj}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <BookOpen className="h-5 w-5 text-green-500" />
                      <h3 className="font-semibold text-lg">Resources</h3>
                    </div>
                    <div className="space-y-3 ml-7">
                      {phase.resources.map((resource, i) => (
                        <a
                          key={i}
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="font-medium text-sm">{resource.title}</p>
                              <p className="text-xs text-muted-foreground mt-1">{resource.description}</p>
                              <div className="flex items-center gap-2 mt-2 flex-wrap">
                                <span className="inline-block px-2 py-1 rounded text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                                  {resource.type}
                                </span>
                                {(resource as any).verified_date && (
                                  <span className="inline-block px-2 py-1 rounded text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                                    Verified: {(resource as any).verified_date}
                                  </span>
                                )}
                              </div>
                            </div>
                            <LinkIcon className="h-4 w-4 text-muted-foreground ml-2 flex-shrink-0 mt-1" />
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Award className="h-5 w-5 text-yellow-500" />
                      <h3 className="font-semibold text-lg">Milestone Project</h3>
                    </div>
                    <p className="text-sm text-muted-foreground ml-7">{phase.milestone_project}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-lg mb-3">Success Criteria</h3>
                    <ul className="space-y-2 ml-7">
                      {phase.success_criteria.map((criterion, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex items-start">
                          <span className="mr-3 text-green-500 font-bold">✓</span>
                          {criterion}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {roadmapData.related_niches.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-12"
          >
            <Card>
              <CardHeader>
                <CardTitle>Related Niches to Explore</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {roadmapData.related_niches.map((niche, i) => (
                    <div
                      key={i}
                      className="px-3 py-1.5 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 text-sm font-medium"
                    >
                      {niche}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {roadmapData.community_resources.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mb-12"
          >
            <Card>
              <CardHeader>
                <CardTitle>Community Resources</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {roadmapData.community_resources.map((resource, i) => (
                    <a
                      key={i}
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      <p className="font-medium text-sm">{resource.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">{resource.description}</p>
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex justify-center gap-4"
        >
          <Button
            onClick={() => navigate("/explorer")}
            variant="outline"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Map
          </Button>
        </motion.div>
      </div>

      <footer className="py-8 text-center text-sm text-muted-foreground border-t mt-12">
        Made with ✨ by WonderAtlas — Explore Beyond the Obvious
      </footer>
    </div>
  );
}