import { useState } from "react";
import { createHashRouter, RouterProvider, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import NotFound from "./pages/NotFound";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Demo from "./Demo";
import LandingPage from "./pages/LandingPage";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          {
            // Use a router with future flags to opt-in to v7 behaviors
          }
          <RouterProvider
            router={createHashRouter(
              [
                { path: "/", element: <LandingPage /> },
                { path: "/login", element: <Login /> },
                { path: "/signup", element: <Signup /> },
                { path: "/dashboard", element: <Index /> },
                { path: "/demo", element: <Demo /> },
                { path: "*", element: <NotFound /> },
              ],
              { future: { v7_startTransition: true, v7_relativeSplatPath: true } }
            )}
          />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;