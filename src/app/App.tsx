import { useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { Dashboard } from "./components/Dashboard";
import { OperationNameModal } from "./components/OperationNameModal";
import { OperationPage } from "./components/OperationPage";
import { LoginPage } from "./components/LoginPage";
import { TeamsManagement } from "./components/TeamsManagement";
import { TeamDetailPage } from "./components/TeamDetailPage";
import { AddNewTeam } from "./components/AddNewTeam";

interface OperationData {
  name: string;
  type: string;
  description: string;
}

interface UserData {
  role: string;
  email: string;
}

interface Personnel {
  id: string;
  personnelId: string;
  name: string;
  rank: string;
  roleType: string;
  specialization: string;
  status: "Active" | "Injured" | "Missing";
  assignedTo?: string;
  assignedRole?: string;
}

interface VehicleConfig {
  id: string;
  type: string;
  category: string;
  name: string;
  crew: {
    [key: string]: string;
  };
  troopSlots: string[];
}

interface Team {
  id: string;
  name: string;
  leader: string;
  rank: string;
  status:
    | "Active"
    | "Standby"
    | "Deployed"
    | "Compromised"
    | "Maintenance";
  vehicle: string;
  assignedMission: string;
  category: "Friendly" | "Enemy";
  branch:
    | "Infantry"
    | "Armored"
    | "Artillery"
    | "Air Support"
    | "Recon"
    | "Engineering"
    | "Logistics";
  secondaryType: string;
  vehicleCategory:
    | "Air Vehicle"
    | "Helicopter"
    | "Ground Light Vehicle"
    | "Ground Heavy Vehicle";
  vehicleName: string;
  vehicleCount: number;
  teamSize: number;
  personnel?: Personnel[];
  vehicleConfigs?: VehicleConfig[];
  secondInCommand?: string;
}

const initialTeams: Team[] = [
  {
    id: "T-101",
    name: "Alpha Strike Unit",
    leader: "Capt. Ahmed Khan",
    rank: "Captain",
    status: "Active",
    vehicle: "Al-Khalid Tank",
    assignedMission: "Border Surveillance",
    category: "Friendly",
    branch: "Armored",
    secondaryType: "Tank Regiment",
    vehicleCategory: "Ground Heavy Vehicle",
    vehicleName: "Al-Khalid",
    vehicleCount: 3,
    teamSize: 12,
  },
  {
    id: "T-102",
    name: "Bravo Recon",
    leader: "Lt. Usman Tariq",
    rank: "Lieutenant",
    status: "Standby",
    vehicle: "Humvee",
    assignedMission: "No Active Mission",
    category: "Friendly",
    branch: "Recon",
    secondaryType: "Scout Team",
    vehicleCategory: "Ground Light Vehicle",
    vehicleName: "Humvee",
    vehicleCount: 2,
    teamSize: 8,
  },
  {
    id: "T-103",
    name: "Charlie Armored",
    leader: "Maj. Bilal Ahmed",
    rank: "Major",
    status: "Active",
    vehicle: "Al-Zarrar",
    assignedMission: "Mountain Patrol",
    category: "Friendly",
    branch: "Armored",
    secondaryType: "Tank Regiment",
    vehicleCategory: "Ground Heavy Vehicle",
    vehicleName: "Al-Zarrar",
    vehicleCount: 4,
    teamSize: 16,
  },
  {
    id: "T-104",
    name: "Delta SSG",
    leader: "Capt. Hamza Malik",
    rank: "Captain",
    status: "Active",
    vehicle: "Mi-17",
    assignedMission: "Counter Terror Operation",
    category: "Friendly",
    branch: "Infantry",
    secondaryType: "SSG",
    vehicleCategory: "Helicopter",
    vehicleName: "Mi-17",
    vehicleCount: 1,
    teamSize: 10,
  },
];

export default function App() {
  const [user, setUser] = useState<UserData | null>(null);
  const [operationData, setOperationData] =
    useState<OperationData | null>(null);
  const [activeMenuItem, setActiveMenuItem] =
    useState("dashboard");
  const [selectedTeamId, setSelectedTeamId] = useState<
    string | null
  >(null);
  const [showAddTeam, setShowAddTeam] = useState(false);
  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogin = (role: string, email: string) => {
    setUser({ role, email });
  };

  const handleSaveOperationName = (data: OperationData) => {
    setOperationData(data);
  };

  const handleUpdateOperation = (data: OperationData) => {
    setOperationData(data);
  };

  const handleViewTeam = (teamId: string) => {
    setSelectedTeamId(teamId);
  };

  const handleBackToTeams = () => {
    setSelectedTeamId(null);
    setShowAddTeam(false);
  };

  const handleAddTeam = () => {
    setShowAddTeam(true);
    setSelectedTeamId(null);
  };

  const handleSaveTeam = (newTeam: Team) => {
    setTeams([...teams, newTeam]);
  };

  const handleDeleteTeam = (teamId: string) => {
    setTeams(teams.filter((team) => team.id !== teamId));
  };

  const handleEditTeam = (teamId: string) => {
    alert(
      `Edit functionality for team ${teamId} - Coming soon`,
    );
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Show login page if user is not logged in
  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderContent = () => {
    if (!operationData) {
      return (
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          <p className="text-lg uppercase tracking-wide">
            Loading...
          </p>
        </div>
      );
    }

    switch (activeMenuItem) {
      case "dashboard":
        return (
          <Dashboard
            operationName={operationData.name}
            teams={teams}
          />
        );
      case "operational-areas":
        return (
          <OperationPage
            operationData={operationData}
            onUpdateOperation={handleUpdateOperation}
          />
        );
      case "teams":
        if (showAddTeam) {
          return (
            <AddNewTeam
              onBack={handleBackToTeams}
              onSaveTeam={handleSaveTeam}
              existingTeams={teams}
            />
          );
        }
        if (selectedTeamId) {
          const selectedTeam = teams.find(
            (t) => t.id === selectedTeamId,
          );
          return (
            <TeamDetailPage
              onBack={handleBackToTeams}
              team={selectedTeam}
            />
          );
        }
        return (
          <TeamsManagement
            onViewTeam={handleViewTeam}
            onAddTeam={handleAddTeam}
            teams={teams}
            onDeleteTeam={handleDeleteTeam}
            onEditTeam={handleEditTeam}
          />
        );
      default:
        return (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <p className="text-lg uppercase tracking-wide">
              {activeMenuItem.replace("-", " ")} - Coming Soon
            </p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Show modal if operation name not set */}
      {!operationData && (
        <OperationNameModal onSave={handleSaveOperationName} />
      )}

      {/* Sidebar */}
      <Sidebar
        activeItem={activeMenuItem}
        onItemClick={setActiveMenuItem}
        isOpen={sidebarOpen}
        onToggle={toggleSidebar}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        <Header onToggleSidebar={toggleSidebar} />

        {/* Content */}
        {renderContent()}
      </div>
    </div>
  );
}