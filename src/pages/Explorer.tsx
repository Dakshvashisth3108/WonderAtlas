import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Plus, Sparkles, X } from "lucide-react";
import { useAction, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import CuriosityMapVisualization from "@/components/CuriosityMapVisualization";
import { useAuth } from "@/hooks/use-auth";
import { useNavigate } from "react-router";

export default function Explorer() {
  const { isLoading: authLoading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [interests, setInterests] = useState<string[]>([]);
  const [currentInterest, setCurrentInterest] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [mapData, setMapData] = useState<any>(null);

  const generateMap = useAction(api.ai.generateCuriosityMap);
  const latestMap = useQuery(api.curiosityMaps.getLatestMap);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    navigate("/auth");
    return null;
  }

  const addInterest = () => {
    if (currentInterest.trim() && interests.length < 5) {
      setInterests([...interests, currentInterest.trim()]);
      setCurrentInterest("");
    }
  };

  const removeInterest = (index: number) => {
    setInterests(interests.filter((_, i) => i !== index));
  };

  const handleGenerateMap = async () => {
    if (interests.length < 3) {
      toast.error("Please add at least 3 interests");
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateMap({ interests });
      setMapData(result);
      toast.success("Curiosity map generated!");
    } catch (error: any) {
      console.error("Error generating map:", error);
      if (error.message?.includes("API key")) {
        toast.error("OpenRouter API key not configured. Please contact support.");
      } else {
        toast.error("Failed to generate map. Please try again.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerate = async () => {
    await handleGenerateMap();
  };

  const displayMap = mapData || latestMap?.mapData;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center mb-4">
            <img
              src="/logo.svg"
              alt="SkillScape"
              className="h-12 w-12 cursor-pointer"
              onClick={() => navigate("/")}
            />
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">
            The Curiosity Cartographer
          </h1>
          <p className="text-muted-foreground text-lg">
            Discover unique hobbies and creative fields tailored to your interests
          </p>
        </motion.div>

        {!displayMap ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle>Enter Your Interests</CardTitle>
                <CardDescription>
                  Add 3-5 things you're passionate about (e.g., art, AI, sports, cooking)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex gap-2">
                  <Input
                    placeholder="Type an interest..."
                    value={currentInterest}
                    onChange={(e) => setCurrentInterest(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addInterest();
                      }
                    }}
                    disabled={interests.length >= 5}
                  />
                  <Button
                    onClick={addInterest}
                    disabled={!currentInterest.trim() || interests.length >= 5}
                    size="icon"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                {interests.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {interests.map((interest, index) => (
                      <motion.div
                        key={index}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-full text-sm font-medium"
                      >
                        {interest}
                        <button
                          onClick={() => removeInterest(index)}
                          className="hover:text-primary/70 transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                )}

                <Button
                  onClick={handleGenerateMap}
                  disabled={interests.length < 3 || isGenerating}
                  className="w-full"
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating Your Map...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Curiosity Map
                    </>
                  )}
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  {interests.length}/5 interests added • Minimum 3 required
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="flex justify-center">
              <CuriosityMapVisualization data={displayMap} />
            </div>

            <div className="flex justify-center gap-4">
              <Button
                onClick={handleRegenerate}
                disabled={isGenerating}
                variant="outline"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Regenerating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Regenerate Suggestions
                  </>
                )}
              </Button>
              <Button
                onClick={() => {
                  setMapData(null);
                  setInterests([]);
                }}
                variant="outline"
              >
                Start Over
              </Button>
            </div>
          </motion.div>
        )}
      </div>

      <footer className="py-8 text-center text-sm text-muted-foreground">
        Made with ❤️ by SkillScape — AI Curiosity Explorer
      </footer>
    </div>
  );
}
