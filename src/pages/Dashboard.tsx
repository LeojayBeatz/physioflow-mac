import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users, AlertCircle, Loader2, Plus, Heart } from "lucide-react";
import { toast } from "sonner";

interface Patient {
  id: string;
  full_name: string;
  email?: string;
  status?: string;
}

interface Stats {
  totalPatients: number;
  alertCount: number;
}

export default function Dashboard() {
  const navigate = useNavigate();

  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({ totalPatients: 0, alertCount: 0 });
  const [patients, setPatients] = useState<Patient[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [patientEmail, setPatientEmail] = useState("");

  const userName = user?.user_metadata?.full_name;

  useEffect(() => {
    const fetchUserAndData = async () => {
      try {
        setLoading(true);
        if (!user) return; // Should be handled by PrivateRoute

        // Real Data Fetch with Evolutions
        const { data: patientsData, error } = await supabase
          .from("patients")
          .select(`
                *,
                patient_evolutions (
                    created_at,
                    pain_level
                )
            `)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;

        const allPatients = patientsData || [];

        // Calculate Stats based on LATEST evolution
        const painAlerts = allPatients.filter(p => {
          if (!p.patient_evolutions || p.patient_evolutions.length === 0) return false;

          // Sort evolutions by date DESC
          const sorted = p.patient_evolutions.sort((a: any, b: any) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );

          const lastPain = sorted[0].pain_level;
          // Attach current pain to patient object for display
          (p as any).current_pain = lastPain;

          return (lastPain || 0) >= 8;
        });

        setPatients(allPatients);
        setStats({
          totalPatients: allPatients.length,
          alertCount: painAlerts.length
        });
        setAlerts(painAlerts);

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        toast.error("Erro ao carregar dados do dashboard.");
        setStats({ totalPatients: 0, alertCount: 0 }); // Fallback
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchUserAndData();
    }
  }, [user]);

  const handleInvitePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    try {
      console.log("Inviting patient:", patientEmail);
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success("Convite enviado com sucesso!");
      setInviteOpen(false);
      setPatientEmail("");
    } catch (error) {
      console.error("Error inviting patient:", error);
      toast.error("Erro ao convidar paciente.");
    } finally {
      setInviting(false);
    }
  };

  const handleAlertClick = (patientId: string) => {
    navigate(`/patients?openId=${patientId}&tab=evolution`);
  };

  const filteredPatients = patients.filter(patient =>
    patient.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (patient.email && patient.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Bem-vindo de volta, {userName || "Fisioterapeuta"}
          </p>
        </div>
        <div className="w-full md:w-64">
          <Input
            placeholder="Buscar paciente..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Total Patients Card */}
        <Card className="border border-border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Total de Pacientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl md:text-3xl font-bold text-foreground">
              {stats.totalPatients}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Pacientes ativos vinculados
            </p>
          </CardContent>
        </Card>

        {/* Alerts Card */}
        <Card className={`border border-border shadow-sm transition-colors ${stats.alertCount > 0 ? "bg-red-50/50 dark:bg-red-900/10 border-red-200 dark:border-red-900/50" : "bg-green-50/50 dark:bg-green-900/10 border-green-200 dark:border-green-900/50"}`}>
          <CardHeader className="pb-3">
            <CardTitle className={`text-sm font-semibold flex items-center gap-2 ${stats.alertCount > 0 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"}`}>
              <AlertCircle className="w-5 h-5" />
              Alertas de Dor Severa
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl md:text-3xl font-bold ${stats.alertCount > 0 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"}`}>
              {stats.alertCount}
            </div>

            {stats.alertCount > 0 ? (
              <div className="mt-4 border-t pt-4 border-red-200/50 dark:border-red-900/50">
                <p className="text-xs text-red-500 font-bold uppercase mb-2">Requer Atenção Imediata:</p>
                <ul className="space-y-2">
                  {alerts.map((patient) => (
                    <li
                      key={patient.id}
                      onClick={() => handleAlertClick(patient.id)}
                      className="flex items-center justify-between text-sm p-2 bg-white dark:bg-card rounded shadow-sm cursor-pointer hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors border border-red-100 dark:border-red-900/30 group"
                    >
                      <span className="font-medium text-foreground group-hover:text-red-700 dark:group-hover:text-red-300">{patient.full_name}</span>
                      <Badge variant="destructive" className="flex items-center gap-1">
                        <Heart className="w-3 h-3 fill-current" />
                        EVA {patient.current_pain}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-xs text-green-600 dark:text-green-400 mt-2">
                Tudo tranquilo! Nenhum paciente com dor crítica.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Patients Section */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-0">
          <h2 className="text-xl font-bold text-foreground">Meus Pacientes</h2>
          <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
            <DialogTrigger asChild>
              <Button className="w-full md:w-auto bg-primary text-primary-foreground hover:bg-primary/90 text-xs md:text-sm">
                <Plus className="w-4 h-4 mr-2" />
                Convidar
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Convidar Novo Paciente</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleInvitePatient} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="patient-id">ID do Paciente</Label>
                  <Input
                    id="patient-id"
                    placeholder="Cole o UUID do paciente"
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                    disabled={inviting}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Solicite o ID do paciente ou email registrado
                  </p>
                </div>
                <Button
                  type="submit"
                  disabled={inviting}
                  className="w-full bg-primary text-primary-foreground"
                >
                  {inviting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Convidando...
                    </>
                  ) : (
                    "Convidar"
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Patients Table */}
        {patients.length > 0 ? (
          <Card className="border border-border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border">
                    <TableHead className="text-foreground font-semibold whitespace-nowrap">
                      Nome
                    </TableHead>
                    <TableHead className="text-foreground font-semibold whitespace-nowrap">
                      Status
                    </TableHead>
                    <TableHead className="text-foreground font-semibold text-right whitespace-nowrap">
                      Ações
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPatients.map((patient) => (
                    <TableRow key={patient.id} className="border-b border-border hover:bg-muted/50">
                      <TableCell className="text-foreground font-medium whitespace-nowrap">
                        {patient.full_name}
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-accent text-accent-foreground">
                          Ativo
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <div
                          onClick={() => navigate(`/patients?openId=${patient.id}`)}
                          className="text-primary hover:text-primary/80 text-sm font-medium transition-colors cursor-pointer"
                        >
                          Ver Detalhes
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        ) : (
          <Card className="border border-border shadow-sm">
            <CardContent className="py-12 text-center">
              <Heart className="w-12 h-12 text-muted mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">
                Nenhum paciente vinculado ainda
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Clique em "Convidar Paciente" para começar
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

