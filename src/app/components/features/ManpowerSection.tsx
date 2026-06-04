import React from "react";
import { Users, UserCheck } from "lucide-react";
import { Personnel } from "../../types/core";
import { allRanks } from "../../constants/general";
import { airForceRanks } from "../../constants/air";

interface ManpowerSectionProps {
  primaryBranch: string;
  secondaryBranch: string;
  totalPersonnel: number;
  setTotalPersonnel: (val: number) => void;
  personnel: Personnel[];
  updatePersonnel: (id: string, field: string, value: any) => void;
  secondInCommand: string;
  setSecondInCommand: (val: string) => void;
  getRoleOptions: () => string[];
}

export const ManpowerSection: React.FC<ManpowerSectionProps> = ({
  primaryBranch,
  secondaryBranch,
  totalPersonnel,
  setTotalPersonnel,
  personnel,
  updatePersonnel,
  secondInCommand,
  setSecondInCommand,
  getRoleOptions,
}) => {
  if (!secondaryBranch) return null;



  return (
    <div className="mb-6 bg-card border-2 border-accent rounded">
      <div className="bg-accent/20 border-b-2 border-accent px-6 py-4">
        <h2 className="text-lg uppercase tracking-wide flex items-center gap-2">
          <div className="w-1 h-6 bg-accent"></div>
          <Users className="w-6 h-6 text-accent" />
          Manpower Creation (Mandatory)
        </h2>
        <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wide">
          {secondaryBranch === "Special Service Group (SSG)"
            ? 'P-001 will be auto-assigned as "Assault Commander" (Fixed)'
            : secondaryBranch === "Mechanized Infantry" || secondaryBranch === "Motorized Infantry"
            ? 'P-001 will be auto-assigned as "Vehicle Commander" (Fixed)'
            : secondaryBranch === "Regular Infantry" || secondaryBranch === "Mountain Infantry"
            ? 'P-001 will be auto-assigned as "Commander" (Fixed)'
            : 'P-001 will be auto-assigned as "Commander"'}
        </p>
      </div>
      <div className="p-6">
        <div className="mb-6">
          <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground">
            Total Personnel Count
          </label>
          <input
            type="number"
            min="1"
            max="100"
            value={totalPersonnel || ""}
            onChange={(e) => setTotalPersonnel(parseInt(e.target.value) || 0)}
            placeholder="Enter total number of personnel"
            className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground"
          />
        </div>

        {/* Personnel Table */}
        {personnel.length > 0 && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm uppercase tracking-wide">
                Personnel Roster
              </h3>
              <span className="text-xs text-muted-foreground">
                {personnel.length} Personnel
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-2 border-border">
                <thead className="bg-muted/20 border-b-2 border-border">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs uppercase tracking-widest">
                      Personnel ID
                    </th>
                    <th className="px-3 py-2 text-left text-xs uppercase tracking-widest">
                      Name
                    </th>
                    <th className="px-3 py-2 text-left text-xs uppercase tracking-widest">
                      Rank
                    </th>
                    <th className="px-3 py-2 text-left text-xs uppercase tracking-widest">
                      Role Type
                    </th>
                    <th className="px-3 py-2 text-left text-xs uppercase tracking-widest">
                      Specialization
                    </th>
                    <th className="px-3 py-2 text-left text-xs uppercase tracking-widest">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {personnel.map((person, idx) => (
                    <tr
                      key={person.id}
                      className="border-b border-border hover:bg-muted/10"
                    >
                      <td className="px-3 py-2 font-mono text-sm">
                        {person.personnelId}
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={person.name}
                          onChange={(e) =>
                            updatePersonnel(
                              person.id,
                              "name",
                              e.target.value,
                            )
                          }
                          placeholder={
                            idx === 0
                              ? "Auto-filled from Team Leader"
                              : "Name"
                          }
                          disabled={idx === 0}
                          className="w-full px-2 py-1 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={person.rank}
                          onChange={(e) =>
                            updatePersonnel(
                              person.id,
                              "rank",
                              e.target.value,
                            )
                          }
                          disabled={idx === 0}
                          className="w-full px-2 py-1 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {(primaryBranch === "Air Support" && secondaryBranch === "Fighter Unit"
                            ? airForceRanks
                            : allRanks
                          ).map((rank) => (
                            <option
                              key={rank}
                              value={rank}
                            >
                              {rank}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={person.roleType}
                          onChange={(e) =>
                            updatePersonnel(
                              person.id,
                              "roleType",
                              e.target.value,
                            )
                          }
                          disabled={idx === 0}
                          className="w-full px-2 py-1 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {idx === 0 ? (
                            <option value={person.roleType}>
                              {person.roleType}
                            </option>
                          ) : (
                            getRoleOptions()
                              .filter((role) => {
                                if (primaryBranch === "Air Support" && secondaryBranch === "Fighter Unit") return true;
                                if (primaryBranch === "Air Support" && secondaryBranch === "Helicopter Unit") return true;
                                if (primaryBranch === "Artillery") return true;
                                if (role === "Vehicle Commander" && (secondaryBranch === "Mechanized Infantry" || secondaryBranch === "Motorized Infantry")) return true;
                                if (role === "Tank Commander" && primaryBranch === "Armored") return true;

                                return role !== "Commander" &&
                                       role !== "Assault Commander" &&
                                       role !== "Vehicle Commander" &&
                                       role !== "Tank Commander" &&
                                       role !== "Section Commander";
                              })
                              .map((role) => (
                                <option
                                  key={role}
                                  value={role}
                                >
                                  {role}
                                </option>
                              ))
                          )}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={person.specialization}
                          onChange={(e) =>
                            updatePersonnel(
                              person.id,
                              "specialization",
                              e.target.value,
                            )
                          }
                          placeholder="Optional"
                          className="w-full px-2 py-1 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={person.status}
                          onChange={(e) =>
                            updatePersonnel(
                              person.id,
                              "status",
                              e.target.value,
                            )
                          }
                          className="w-full px-2 py-1 bg-input-background border border-border rounded-sm focus:outline-none focus:border-accent text-sm cursor-pointer"
                        >
                          <option value="Active">Active</option>
                          <option value="Injured">Injured</option>
                          <option value="Missing">Missing</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Second-in-Command Selection */}
            <div className="mt-6">
              <label className="block mb-2 text-xs uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-accent" />
                Select Second-in-Command
              </label>
              <select
                value={secondInCommand}
                onChange={(e) => setSecondInCommand(e.target.value)}
                className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:border-accent text-foreground cursor-pointer"
              >
                <option value="">Select 2IC</option>
                {personnel
                  .filter((p) => p.id !== personnel[0]?.id)
                  .map((person) => (
                    <option
                      key={person.id}
                      value={person.id}
                    >
                      {person.personnelId} - {person.name || "Unnamed"} ({person.rank})
                    </option>
                  ))}
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
