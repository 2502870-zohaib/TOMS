import { useState } from 'react';
import { 
  Edit2, 
  Save, 
  X, 
  MapPin, 
  Upload, 
  Target, 
  Map as MapIcon,
  Crosshair,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';

interface OperationData {
  name: string;
  type: string;
  description: string;
}

interface OperationPageProps {
  operationData: OperationData;
  onUpdateOperation: (data: OperationData) => void;
}

interface Mission {
  id: string;
  name: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Planned' | 'In Progress' | 'Completed' | 'On Hold';
  assignedTeams: string[];
}

export function OperationPage({ operationData, onUpdateOperation }: OperationPageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(operationData.name);
  const [operationStatus, setOperationStatus] = useState<'Active' | 'Completed'>('Active');
  const [startDate, setStartDate] = useState('2026-03-03');
  const [endDate, setEndDate] = useState('2026-03-10');

  const [missions] = useState<Mission[]>([
    { 
      id: 'M-001', 
      name: 'Secure Northern Perimeter', 
      priority: 'High', 
      status: 'In Progress',
      assignedTeams: ['Alpha Team', 'Bravo Team']
    },
    { 
      id: 'M-002', 
      name: 'Reconnaissance - East Sector', 
      priority: 'Medium', 
      status: 'Planned',
      assignedTeams: ['Charlie Team']
    },
    { 
      id: 'M-003', 
      name: 'Supply Route Security', 
      priority: 'High', 
      status: 'In Progress',
      assignedTeams: ['Delta Team']
    },
    { 
      id: 'M-004', 
      name: 'Communications Setup', 
      priority: 'Low', 
      status: 'Completed',
      assignedTeams: ['Echo Team']
    },
  ]);

  const handleSaveEdit = () => {
    onUpdateOperation({
      ...operationData,
      name: editedName
    });
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditedName(operationData.name);
    setIsEditing(false);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-destructive text-destructive-foreground';
      case 'Medium': return 'bg-[#8B7355] text-foreground';
      case 'Low': return 'bg-primary/50 text-primary-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'In Progress': return <Clock className="w-4 h-4 text-[#6B8E23]" />;
      case 'Completed': return <CheckCircle2 className="w-4 h-4 text-[#6B8E23]" />;
      case 'Planned': return <AlertCircle className="w-4 h-4 text-[#8B7355]" />;
      case 'On Hold': return <AlertCircle className="w-4 h-4 text-destructive" />;
      default: return null;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-background">
      <div className="p-8 max-w-7xl">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl tracking-wider uppercase mb-2">Operation Management</h1>
          <p className="text-sm text-muted-foreground uppercase tracking-wide">
            Configure and monitor operational parameters
          </p>
        </div>

        {/* Section 1: Operation Details */}
        <div className="mb-8 bg-card border-2 border-border rounded">
          {/* Section Header */}
          <div className="bg-muted/30 border-b-2 border-border px-6 py-4 flex items-center justify-between">
            <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
              <div className="w-1 h-6 bg-accent"></div>
              Operation Details
            </h2>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-accent text-accent-foreground border border-[#3D2817] rounded-sm hover:bg-accent/80 transition-colors flex items-center gap-2 text-sm uppercase tracking-wide"
              >
                <Edit2 className="w-4 h-4" />
                Edit
              </button>
            )}
          </div>

          {/* Section Content */}
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Operation Name */}
            <div>
              <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                Operation Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  className="w-full px-4 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground uppercase tracking-wide"
                />
              ) : (
                <p className="text-lg uppercase tracking-wide">{operationData.name}</p>
              )}
            </div>

            {/* Status */}
            <div>
              <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                Status
              </label>
              {isEditing ? (
                <select
                  value={operationStatus}
                  onChange={(e) => setOperationStatus(e.target.value as 'Active' | 'Completed')}
                  className="w-full px-4 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground uppercase tracking-wide"
                >
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                </select>
              ) : (
                <p className={`text-lg uppercase tracking-wide ${operationStatus === 'Active' ? 'text-[#6B8E23]' : 'text-muted-foreground'}`}>
                  {operationStatus}
                </p>
              )}
            </div>

            {/* Start Date */}
            <div>
              <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Calendar className="w-3 h-3" />
                Start Date
              </label>
              {isEditing ? (
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-4 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                />
              ) : (
                <p className="text-lg">{new Date(startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
              )}
            </div>

            {/* End Date */}
            <div>
              <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Calendar className="w-3 h-3" />
                End Date
              </label>
              {isEditing ? (
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-4 py-2 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
                />
              ) : (
                <p className="text-lg">{new Date(endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
              )}
            </div>
          </div>

          {/* Edit Actions */}
          {isEditing && (
            <div className="px-6 pb-6 flex justify-end gap-3">
              <button
                onClick={handleCancelEdit}
                className="px-4 py-2 bg-muted text-foreground border border-border rounded-sm hover:bg-muted/80 transition-colors flex items-center gap-2 text-sm uppercase tracking-wide"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 bg-accent text-accent-foreground border border-[#3D2817] rounded-sm hover:bg-accent/80 transition-colors flex items-center gap-2 text-sm uppercase tracking-wide"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
            </div>
          )}
        </div>

        {/* Section 2: Map Section */}
        <div className="mb-8 bg-card border-2 border-border rounded">
          {/* Section Header */}
          <div className="bg-muted/30 border-b-2 border-border px-6 py-4">
            <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
              <div className="w-1 h-6 bg-accent"></div>
              Tactical Map
            </h2>
          </div>

          {/* Map Container */}
          <div className="p-6">
            <div className="relative h-96 bg-muted/20 border-2 border-border rounded overflow-hidden mb-4">
              {/* Grid background */}
              <div 
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 35px, #4A5D3F 35px, #4A5D3F 36px),
                                    repeating-linear-gradient(90deg, transparent, transparent 35px, #4A5D3F 35px, #4A5D3F 36px)`
                }}
              ></div>

              {/* Map placeholder content */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <MapIcon className="w-16 h-16 text-muted-foreground/50 mx-auto mb-3" />
                  <p className="text-muted-foreground uppercase tracking-wide">Map View</p>
                  <p className="text-sm text-muted-foreground/70 mt-1">Upload tactical map to begin planning</p>
                </div>
              </div>

              {/* Corner markers */}
              <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-accent"></div>
              <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-accent"></div>
              <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-accent"></div>
              <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-accent"></div>
            </div>

            {/* Map Action Buttons */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button className="px-4 py-3 bg-accent text-accent-foreground border border-[#3D2817] rounded-sm hover:bg-accent/80 transition-colors flex items-center justify-center gap-2 text-sm uppercase tracking-wide">
                <Upload className="w-4 h-4" />
                Upload Map
              </button>
              <button className="px-4 py-3 bg-primary text-primary-foreground border border-border rounded-sm hover:bg-primary/80 transition-colors flex items-center justify-center gap-2 text-sm uppercase tracking-wide">
                <MapPin className="w-4 h-4" />
                Set Base
              </button>
              <button className="px-4 py-3 bg-primary text-primary-foreground border border-border rounded-sm hover:bg-primary/80 transition-colors flex items-center justify-center gap-2 text-sm uppercase tracking-wide">
                <Target className="w-4 h-4" />
                Set Target
              </button>
              <button className="px-4 py-3 bg-primary text-primary-foreground border border-border rounded-sm hover:bg-primary/80 transition-colors flex items-center justify-center gap-2 text-sm uppercase tracking-wide">
                <Crosshair className="w-4 h-4" />
                Set Boundary
              </button>
            </div>
          </div>
        </div>

        {/* Section 3: Objectives / Missions */}
        <div className="bg-card border-2 border-border rounded">
          {/* Section Header */}
          <div className="bg-muted/30 border-b-2 border-border px-6 py-4 flex items-center justify-between">
            <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
              <div className="w-1 h-6 bg-accent"></div>
              Mission Objectives
            </h2>
            <button className="px-4 py-2 bg-accent text-accent-foreground border border-[#3D2817] rounded-sm hover:bg-accent/80 transition-colors text-sm uppercase tracking-wide">
              + Add Mission
            </button>
          </div>

          {/* Missions Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/20 border-b-2 border-border">
                <tr>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-widest">Mission ID</th>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-widest">Mission Name</th>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-widest">Priority</th>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-widest">Status</th>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-widest">Assigned Teams</th>
                  <th className="px-6 py-3 text-left text-xs uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody>
                {missions.map((mission) => (
                  <tr 
                    key={mission.id}
                    className="border-b border-border hover:bg-muted/10 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-mono">{mission.id}</td>
                    <td className="px-6 py-4 text-sm">{mission.name}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-sm text-xs ${getPriorityColor(mission.priority)}`}>
                        {mission.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(mission.status)}
                        <span className="text-sm">{mission.status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {mission.assignedTeams.map((team, idx) => (
                          <span 
                            key={idx}
                            className="px-2 py-1 bg-primary/30 border border-primary rounded-sm text-xs"
                          >
                            {team}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button className="p-2 hover:bg-muted rounded-sm transition-colors" title="Edit mission">
                        <Edit2 className="w-4 h-4 text-accent" />
                      </button>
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
