import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Save, User, Lock } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function Profile() {
    const { session } = useAuth();
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [userEmail, setUserEmail] = useState<string | null>(null);

    // Form state
    const [fullName, setFullName] = useState("");
    const [specialty, setSpecialty] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    useEffect(() => {
        const getProfile = async () => {
            try {
                // PrivateRoute handles auth check
                if (!session?.user) return; // Should not happen but safe check

                const user = session.user;

                setUserEmail(user.email || "");
                setFullName(user.user_metadata?.full_name || "");
                setSpecialty(user.user_metadata?.specialty || "");
            } catch (error) {
                console.error("Error loading profile:", error);
            } finally {
                setLoading(false);
            }
        };

        getProfile();
    }, [session]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setUpdating(true);

        try {
            const updates: any = {
                data: {
                    full_name: fullName,
                    specialty: specialty
                },
            };

            if (password) {
                if (password !== confirmPassword) {
                    toast.error("As senhas não coincidem");
                    setUpdating(false);
                    return;
                }
                updates.password = password;
            }

            const { error } = await supabase.auth.updateUser(updates);

            if (error) {
                toast.error(`Erro ao atualizar perfil: ${error.message}`);
            } else {
                toast.success("Perfil atualizado com sucesso!");
                setPassword("");
                setConfirmPassword("");
            }
        } catch (error) {
            console.error("Error updating profile:", error);
            toast.error("Erro inesperado ao atualizar perfil");
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <div>
                <h1 className="text-3xl font-bold text-foreground">Meu Perfil</h1>
                <p className="text-muted-foreground mt-1">
                    Gerencie suas informações pessoais e segurança
                </p>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-6">
                {/* Personal Info Card */}
                <Card className="border border-border shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="w-5 h-5 text-primary" />
                            Informações Pessoais
                        </CardTitle>
                        <CardDescription>
                            Seus dados de identificação no sistema
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                value={userEmail || ""}
                                disabled
                                className="bg-muted text-muted-foreground"
                            />
                            <p className="text-xs text-muted-foreground">
                                O email não pode ser alterado por segurança.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="fullname">Nome Completo</Label>
                            <Input
                                id="fullname"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="Seu nome completo"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="specialty">Especialidade</Label>
                            <Input
                                id="specialty"
                                value={specialty}
                                onChange={(e) => setSpecialty(e.target.value)}
                                placeholder="Ex: Ortopedia, Neurofuncional"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Security Card */}
                <Card className="border border-border shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Lock className="w-5 h-5 text-secondary" />
                            Segurança
                        </CardTitle>
                        <CardDescription>
                            Atualize sua senha de acesso
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="password">Nova Senha</Label>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Deixe em branco para manter a atual"
                            />
                        </div>

                        {password && (
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Digite a nova senha novamente"
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="flex justify-end">
                    <Button
                        type="submit"
                        disabled={updating}
                        className="bg-primary text-primary-foreground min-w-[150px]"
                    >
                        {updating ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Salvando...
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4 mr-2" />
                                Salvar Alterações
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}
