import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Map, Lightbulb } from "lucide-react";
import { useNavigate } from "react-router";
import { useAuth } from "@/hooks/use-auth";

export default function Landing() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950"
    >
      <div className="container mx-auto px-4">
        {/* Hero Section */}
        <div className="min-h-screen flex flex-col items-center justify-center text-center max-w-4xl mx-auto">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <img
              src="/logo.svg"
              alt="WonderAtlas Logo"
              className="h-24 w-24 mx-auto mb-6"
            />
          </motion.div>

          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-7xl font-bold tracking-tight mb-6"
          >
            WonderAtlas
          </motion.h1>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-2xl md:text-3xl text-muted-foreground mb-4"
          >
            The Curiosity Cartographer
          </motion.p>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-lg text-muted-foreground mb-12 max-w-2xl"
          >
            Discover unique hobbies and creative fields by mapping your interests.
            Our AI finds hidden connections and suggests niche activities you'll love.
          </motion.p>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Button
              size="lg"
              onClick={() => navigate(isAuthenticated ? "/explorer" : "/auth")}
              className="text-lg px-8 py-6"
            >
              {isAuthenticated ? "Go to Explorer" : "Get Started"}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </motion.div>

          {/* Features */}
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="grid md:grid-cols-3 gap-8 mt-24 w-full"
          >
            <div className="text-center space-y-3">
              <div className="flex justify-center">
                <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                  <Sparkles className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <h3 className="text-xl font-semibold">AI-Powered Discovery</h3>
              <p className="text-muted-foreground">
                Advanced AI analyzes your interests to find unique connections and suggest niche hobbies
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="flex justify-center">
                <div className="p-4 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                  <Map className="h-8 w-8 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
              <h3 className="text-xl font-semibold">Interactive Maps</h3>
              <p className="text-muted-foreground">
                Visualize your curiosity landscape with beautiful, interactive network graphs
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="flex justify-center">
                <div className="p-4 bg-pink-100 dark:bg-pink-900/30 rounded-full">
                  <Lightbulb className="h-8 w-8 text-pink-600 dark:text-pink-400" />
                </div>
              </div>
              <h3 className="text-xl font-semibold">Actionable Insights</h3>
              <p className="text-muted-foreground">
                Get specific guidance on how to explore each new hobby or creative field
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      <footer className="py-8 text-center text-sm text-muted-foreground border-t">
        Made with ✨ by WonderAtlas — Explore Beyond the Obvious
      </footer>
    </motion.div>
  );
}