import { useState, useEffect } from "react";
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
  const [username, setUsername] = useState<string | null>(null);
  const [usernameInput, setUsernameInput] = useState("");
  const [showUsernameModal, setShowUsernameModal] = useState(true);
  const [interests, setInterests] = useState<string[]>([]);
  const [currentInterest, setCurrentInterest] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [mapData, setMapData] = useState<any>(null);

  const generateMap = useAction(api.ai.generateCuriosityMap);
  const loadUserSession = useAction(api.sessions.loadUserSession);
  const clearUserSession = useAction(api.sessions.clearUserSession);

  // Load username from localStorage on mount
  useEffect(() => {
    const savedUsername = localStorage.getItem("skillscape_username");
    if (savedUsername) {
      setUsername(savedUsername);
      setShowUsernameModal(false);
      loadUserData(savedUsername);
    }
  }, []);

  const loadUserData = async (user: string) => {
    try {
      const session = await loadUserSession({ username: user });
      if (session?.mapData) {
        setMapData(session.mapData);
        setInterests(session.interests || []);
      }
    } catch (error) {
      console.error("Error loading user session:", error);
    }
  };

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

  const handleUsernameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUsername = usernameInput.trim();
    if (!trimmedUsername) {
      toast.error("Please enter a username");
      return;
    }
    setUsername(trimmedUsername);
    localStorage.setItem("skillscape_username", trimmedUsername);
    setShowUsernameModal(false);
    loadUserData(trimmedUsername);
  };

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
      const result = await generateMap({ interests, username: username || "" });
      setMapData(result);
      // Store interests in localStorage for roadmap generation
      localStorage.setItem("skillscape_interests", JSON.stringify(interests));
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

  const handleStartOver = async () => {
    try {
      if (username) {
        await clearUserSession({ username });
      }
      setMapData(null);
      setInterests([]);
      setUsername(null);
      localStorage.removeItem("skillscape_username");
      setShowUsernameModal(true);
      setUsernameInput("");
      toast.success("Session cleared. Ready for a new user!");
    } catch (error) {
      console.error("Error clearing session:", error);
      toast.error("Failed to clear session");
    }
  };

  // Username Modal
  if (showUsernameModal) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md px-4"
        >
            <Card>
            <CardHeader className="text-center">
              <img
                src="/logo.svg"
                alt="WonderAtlas"
                className="h-12 w-12 mx-auto mb-4"
              />
              <CardTitle>Welcome to WonderAtlas</CardTitle>
              <CardDescription>
                Enter your username to get started
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUsernameSubmit} className="space-y-4">
                <Input
                  placeholder="Enter your username"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  autoFocus
                />
                <Button type="submit" className="w-full">
                  Continue
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  const displayMap = mapData;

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
            WonderAtlas
          </h1>
          <p className="text-muted-foreground text-lg">
            Discover unique hobbies and creative fields tailored to your interests
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Session: <span className="font-semibold">{username}</span>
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
                onClick={handleStartOver}
                variant="outline"
              >
                Start Over
              </Button>
            </div>
          </motion.div>
        )}
      </div>

      <footer className="py-8 text-center text-sm text-muted-foreground">
        Made with ✨ by WonderAtlas — Explore Beyond the Obvious
      </footer>
    </div>
  );
}