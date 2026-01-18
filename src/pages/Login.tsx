import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/lib/supabaseClient";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Loader2, Activity } from "lucide-react";

/**
 * Login Page - Medical Minimalism Design
 * Teal primary, clean typography, generous whitespace
 * Includes both Login and Sign Up functionality
 */
export default function Login() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        toast.error(`Erro ao fazer login: ${error.message}`);
        setLoading(false);
        return;
      }

      toast.success("Login realizado com sucesso!");
      navigate("/");
    } catch (err) {
      toast.error("Erro inesperado ao fazer login");
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Create user account
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: "therapist", // Default role for new users
          },
        },
      });

      if (signUpError) {
        toast.error(`Erro ao registrar: ${signUpError.message}`);
        setLoading(false);
        return;
      }

      if (!authData.user) {
        toast.error("Erro ao criar conta. Tente novamente.");
        setLoading(false);
        return;
      }

      toast.success("Conta criada com sucesso! Você será redirecionado para o login.");

      // Reset form and switch to login mode
      setEmail("");
      setPassword("");
      setFullName("");
      setIsSignUp(false);

      // Auto-login after signup
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err) {
      console.error("Signup error:", err);
      toast.error("Erro inesperado ao registrar");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="flex flex-col items-center justify-center gap-4 mb-4">
          <div className="p-4 bg-teal-50 rounded-full">
            <Activity className="w-16 h-16 text-teal-500" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight font-sans">PhysioFlow</h1>
        </div>
        <p className="text-muted-foreground text-sm">
          Dashboard para Fisioterapeutas
        </p>
      </div>

      {/* Auth Card */}
      <Card className="w-full max-w-md border border-border shadow-sm">
        <CardHeader className="space-y-2">
          <CardTitle className="text-2xl font-bold text-foreground">
            {isSignUp ? "Criar Conta" : "Bem-vindo"}
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            {isSignUp
              ? "Registre-se para acessar o dashboard"
              : "Faça login com suas credenciais para acessar o dashboard"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={isSignUp ? handleSignUp : handleLogin} className="space-y-4">
            {/* Full Name Field (Sign Up only) */}
            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="fullname" className="text-sm font-medium text-foreground">
                  Nome Completo
                </Label>
                <Input
                  id="fullname"
                  type="text"
                  placeholder="Seu nome"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={loading}
                  className="border border-input bg-white text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-foreground">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="border border-input bg-white text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary"
                required
              />
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-foreground">
                Senha
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="border border-input bg-white text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary"
                required
              />
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors duration-200"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {isSignUp ? "Registrando..." : "Entrando..."}
                </>
              ) : (
                isSignUp ? "Criar Conta" : "Entrar"
              )}
            </Button>

            {/* Toggle Sign Up / Login */}
            <div className="text-center pt-2">
              <p className="text-sm text-muted-foreground">
                {isSignUp ? "Já tem uma conta?" : "Não tem uma conta?"}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setEmail("");
                    setPassword("");
                    setFullName("");
                  }}
                  className="text-primary hover:text-primary/80 font-semibold transition-colors"
                >
                  {isSignUp ? "Fazer Login" : "Registrar"}
                </button>
              </p>
            </div>
          </form>

          {/* Demo Credentials (Login mode only) */}
          {!isSignUp && (
            <div className="mt-6 p-3 bg-muted rounded-md border border-border">
              <p className="text-xs font-semibold text-foreground mb-2">
                Dica: Registre-se para criar sua conta
              </p>
              <p className="text-xs text-muted-foreground">
                Use o formulário acima para criar uma nova conta como fisioterapeuta.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Footer */}
      <p className="mt-8 text-xs text-muted-foreground text-center">
        PhysioFlow © 2026 - Plataforma de Prescrição de Exercícios
      </p>
    </div>
  );
}
