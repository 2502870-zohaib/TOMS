import { useState } from 'react';
import { Eye, Edit2, Trash2, Plus, Users, Search, Shield, Activity, Wrench, AlertTriangle } from 'lucide-react';

interface Team {
  id: string;
  name: string;
  leader: string;
  rank: string;
  status: 'Active' | 'Standby' | 'Deployed' | 'Compromised' | 'Maintenance';
  vehicle: string;
  assignedMission: string;
  category: 'Friendly' | 'Enemy';
  branch: 'Infantry' | 'Armored' | 'Artillery' | 'Air Support' | 'Recon' | 'Engineering' | 'Logistics';
  secondaryType: string;
  vehicleCategory: 'Air Vehicle' | 'Helicopter' | 'Ground Light Vehicle' | 'Ground Heavy Vehicle';
  vehicleName: string;
  vehicleCount: number;
  teamSize: number;
}

interface TeamsManagementProps {
  onViewTeam: (teamId: string) => void;
  onAddTeam: () => void;
  teams: Team[];
  onDeleteTeam: (teamId: string) => void;
  onEditTeam: (teamId: string) => void;
}

const getStatusColor = (status: Team['status']) => {
  switch (status) {
    case 'Active':
      return 'bg-[#6B8E23] text-foreground border-[#556B2F]';
    case 'Standby':
      return 'bg-[#4682B4] text-foreground border-[#36648B]';
    case 'Maintenance':
      return 'bg-[#B8860B] text-foreground border-[#8B6914]';
    case 'Compromised':
      return 'bg-destructive text-destructive-foreground border-[#6B2A2A]';
    case 'Deployed':
      return 'bg-[#4682B4] text-foreground border-[#36648B]';
    default:
      return 'bg-muted text-muted-foreground border-border';
  }
};

const getCategoryColor = (category: 'Friendly' | 'Enemy') => {
  return category === 'Friendly' 
    ? 'text-[#6B8E23]' 
    : 'text-destructive';
};

export function TeamsManagement({ onViewTeam, onAddTeam, teams, onDeleteTeam, onEditTeam }: TeamsManagementProps) {
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [vehicleFilter, setVehicleFilter] = useState<string>('All');
  const [branchFilter, setBranchFilter] = useState<string>('All');

  const handleView = (teamId: string) => {
    onViewTeam(teamId);
  };

  const handleEdit = (teamId: string) => {
    onEditTeam(teamId);
  };

  const handleDelete = (teamId: string) => {
    if (confirm(`Are you sure you want to delete team ${teamId}?`)) {
      onDeleteTeam(teamId);
    }
  };

  const handleAddTeam = () => {
    onAddTeam();
  };

  // Safety check for teams
  const safeTeams = teams || [];

  // Filter teams
  const filteredTeams = safeTeams.filter(team => {
    const matchesSearch = team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         team.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         team.leader.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || team.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || team.category === categoryFilter;
    const matchesVehicle = vehicleFilter === 'All' || team.vehicleCategory === vehicleFilter;
    const matchesBranch = branchFilter === 'All' || team.branch === branchFilter;

    return matchesSearch && matchesStatus && matchesCategory && matchesVehicle && matchesBranch;
  });

  // Calculate summary stats
  const totalTeams = safeTeams.length;
  const activeTeams = safeTeams.filter(t => t.status === 'Active').length;
  const standbyTeams = safeTeams.filter(t => t.status === 'Standby').length;
  const compromisedTeams = safeTeams.filter(t => t.status === 'Compromised').length;
  const maintenanceTeams = safeTeams.filter(t => t.status === 'Maintenance').length;

  return (
    <div className="flex-1 overflow-y-auto bg-background">
      <div className="p-8 max-w-[1600px]">
        {/* Page Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl tracking-wider uppercase mb-2 flex items-center gap-3">
              <Users className="w-8 h-8 text-accent" />
              Teams Management
            </h1>
            <p className="text-sm text-muted-foreground uppercase tracking-wide">
              Manage and monitor all tactical teams
            </p>
          </div>

          {/* Add New Team Button */}
          <button
            onClick={handleAddTeam}
            className="px-6 py-3 bg-accent text-accent-foreground border-2 border-[#3D2817] rounded-sm hover:bg-accent/90 transition-all flex items-center gap-2 uppercase tracking-wide relative overflow-hidden group"
          >
            <Plus className="w-5 h-5" />
            <span className="relative z-10">Add New Team</span>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="mb-6 bg-card border-2 border-border rounded p-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Status Filter */}
            <div>
              <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                Status Filter
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-foreground text-sm cursor-pointer"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Standby">Standby</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Compromised">Compromised</option>
              </select>
            </div>

            {/* Team Category */}
            <div>
              <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                Team Category
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-foreground text-sm cursor-pointer"
              >
                <option value="All">All Categories</option>
                <option value="Friendly">Friendly</option>
                <option value="Enemy">Enemy</option>
              </select>
            </div>

            {/* Vehicle Type */}
            <div>
              <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                Vehicle Type
              </label>
              <select
                value={vehicleFilter}
                onChange={(e) => setVehicleFilter(e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-foreground text-sm cursor-pointer"
              >
                <option value="All">All Vehicles</option>
                <option value="Air Vehicle">Air Vehicle</option>
                <option value="Helicopter">Helicopter</option>
                <option value="Ground Light Vehicle">Ground Light Vehicle</option>
                <option value="Ground Heavy Vehicle">Ground Heavy Vehicle</option>
              </select>
            </div>

            {/* Branch Filter */}
            <div>
              <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                Branch Filter
              </label>
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-foreground text-sm cursor-pointer"
              >
                <option value="All">All Branches</option>
                <option value="Infantry">Infantry</option>
                <option value="Armored">Armored</option>
                <option value="Artillery">Artillery</option>
                <option value="Air Support">Air Support</option>
                <option value="Recon">Recon</option>
                <option value="Engineering">Engineering</option>
                <option value="Logistics">Logistics</option>
              </select>
            </div>

            {/* Search Bar */}
            <div>
              <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search teams..."
                  className="w-full pl-10 pr-3 py-2 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-foreground text-sm placeholder:text-muted-foreground/50"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-5 gap-4">
          {/* Total Teams */}
          <div className="bg-card border-2 border-border rounded p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-primary/20 border border-primary rounded-sm flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-mono">{totalTeams}</p>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Total Teams</p>
              </div>
            </div>
          </div>

          {/* Active Teams */}
          <div className="bg-card border-2 border-[#556B2F] rounded p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-[#6B8E23]/20 border border-[#6B8E23] rounded-sm flex items-center justify-center">
                <Activity className="w-5 h-5 text-[#6B8E23]" />
              </div>
              <div>
                <p className="text-2xl font-mono">{activeTeams}</p>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Active Teams</p>
              </div>
            </div>
          </div>

          {/* Standby Teams */}
          <div className="bg-card border-2 border-[#36648B] rounded p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-[#4682B4]/20 border border-[#4682B4] rounded-sm flex items-center justify-center">
                <Users className="w-5 h-5 text-[#4682B4]" />
              </div>
              <div>
                <p className="text-2xl font-mono">{standbyTeams}</p>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Standby Teams</p>
              </div>
            </div>
          </div>

          {/* Compromised Units */}
          <div className="bg-card border-2 border-destructive rounded p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-destructive/20 border border-destructive rounded-sm flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-mono">{compromisedTeams}</p>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Compromised</p>
              </div>
            </div>
          </div>

          {/* Maintenance Units */}
          <div className="bg-card border-2 border-[#8B6914] rounded p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-[#B8860B]/20 border border-[#B8860B] rounded-sm flex items-center justify-center">
                <Wrench className="w-5 h-5 text-[#B8860B]" />
              </div>
              <div>
                <p className="text-2xl font-mono">{maintenanceTeams}</p>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Maintenance</p>
              </div>
            </div>
          </div>
        </div>

        {/* Teams Table */}
        <div className="bg-card border-2 border-border rounded overflow-hidden">
          {/* Table Header */}
          <div className="bg-muted/30 border-b-2 border-border px-6 py-4">
            <h2 className="text-sm uppercase tracking-widest flex items-center gap-2">
              <div className="w-1 h-5 bg-accent"></div>
              Teams Roster ({filteredTeams.length} of {totalTeams})
            </h2>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/20 border-b-2 border-border">
                <tr>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-widest whitespace-nowrap">
                    Team ID
                  </th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-widest whitespace-nowrap">
                    Team Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-widest whitespace-nowrap">
                    Category
                  </th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-widest whitespace-nowrap">
                    Branch
                  </th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-widest whitespace-nowrap">
                    Secondary Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-widest whitespace-nowrap">
                    Vehicle Category
                  </th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-widest whitespace-nowrap">
                    Vehicle Name
                  </th>
                  <th className="px-4 py-3 text-center text-xs uppercase tracking-widest whitespace-nowrap">
                    Vehicle Count
                  </th>
                  <th className="px-4 py-3 text-center text-xs uppercase tracking-widest whitespace-nowrap">
                    Team Size
                  </th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-widest whitespace-nowrap">
                    Current Mission
                  </th>
                  <th className="px-4 py-3 text-left text-xs uppercase tracking-widest whitespace-nowrap">
                    Status
                  </th>
                  <th className="px-4 py-3 text-center text-xs uppercase tracking-widest whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTeams.map((team) => (
                  <tr
                    key={team.id}
                    onMouseEnter={() => setHoveredRow(team.id)}
                    onMouseLeave={() => setHoveredRow(null)}
                    onClick={() => handleView(team.id)}
                    className={`border-b border-border cursor-pointer transition-all ${
                      hoveredRow === team.id 
                        ? 'bg-[#556B2F]/20 border-accent/50' 
                        : 'hover:bg-muted/10'
                    }`}
                  >
                    {/* Team ID */}
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm font-medium">
                        {team.id}
                      </span>
                    </td>

                    {/* Team Name */}
                    <td className="px-4 py-3">
                      <span className="text-sm font-medium">{team.name}</span>
                    </td>

                    {/* Category */}
                    <td className="px-4 py-3">
                      <span className={`text-sm font-medium ${getCategoryColor(team.category)}`}>
                        {team.category}
                      </span>
                    </td>

                    {/* Branch */}
                    <td className="px-4 py-3">
                      <span className="text-sm">{team.branch}</span>
                    </td>

                    {/* Secondary Type */}
                    <td className="px-4 py-3">
                      <span className="text-sm text-muted-foreground">{team.secondaryType}</span>
                    </td>

                    {/* Vehicle Category */}
                    <td className="px-4 py-3">
                      <span className="text-sm">{team.vehicleCategory}</span>
                    </td>

                    {/* Vehicle Name */}
                    <td className="px-4 py-3">
                      <span className="text-sm">{team.vehicleName}</span>
                    </td>

                    {/* Vehicle Count */}
                    <td className="px-4 py-3 text-center">
                      <span className="font-mono text-sm font-medium">{team.vehicleCount}</span>
                    </td>

                    {/* Team Size */}
                    <td className="px-4 py-3 text-center">
                      <span className="font-mono text-sm font-medium">{team.teamSize}</span>
                    </td>

                    {/* Current Mission */}
                    <td className="px-4 py-3">
                      <span className={`text-sm ${team.assignedMission === 'No Active Mission' ? 'text-muted-foreground italic' : ''}`}>
                        {team.assignedMission}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-sm text-xs uppercase tracking-wide border ${getStatusColor(team.status)}`}>
                        {team.status === 'Compromised' && (
                          <span className="w-2 h-2 bg-current rounded-full mr-2 animate-pulse"></span>
                        )}
                        {team.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleView(team.id);
                          }}
                          className="p-2 bg-primary/30 hover:bg-primary/50 border border-primary rounded-sm transition-colors"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(team.id);
                          }}
                          className="p-2 bg-accent/30 hover:bg-accent/50 border border-accent rounded-sm transition-colors"
                          title="Edit team"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(team.id);
                          }}
                          className="p-2 bg-destructive/30 hover:bg-destructive/50 border border-destructive rounded-sm transition-colors"
                          title="Delete team"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
