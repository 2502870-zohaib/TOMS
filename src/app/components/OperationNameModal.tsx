import { useState } from 'react';
import { Shield, ChevronDown } from 'lucide-react';

interface OperationNameModalProps {
  onSave: (data: { name: string; type: string; description: string }) => void;
}

export function OperationNameModal({ onSave }: OperationNameModalProps) {
  const [operationName, setOperationName] = useState('');
  const [operationType, setOperationType] = useState('Recon');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (operationName.trim()) {
      onSave({ 
        name: operationName.trim(), 
        type: operationType,
        description: description.trim() 
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-card border-4 border-accent rounded-sm shadow-2xl w-full max-w-2xl">
        {/* Header with military stripes */}
        <div className="bg-accent border-b-4 border-[#3D2817] px-8 py-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#8B7355] to-transparent"></div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#8B7355] to-transparent"></div>
          
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-14 h-14 bg-background/40 border-2 border-accent-foreground/30 rounded flex items-center justify-center">
              <Shield className="w-8 h-8 text-accent-foreground" />
            </div>
            <div>
              <h2 className="text-2xl tracking-wider uppercase mb-1">Initialize New Operation</h2>
              <p className="text-sm text-accent-foreground/80 uppercase tracking-wide">
                Define Operation Name to Begin
              </p>
            </div>
          </div>
        </div>

        {/* Body with tactical grid background */}
        <form onSubmit={handleSubmit} className="p-8 relative">
          {/* Subtle tactical background pattern */}
          <div 
            className="absolute inset-0 opacity-5 pointer-events-none"
            style={{
              backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 20px, #4A5D3F 20px, #4A5D3F 21px),
                                repeating-linear-gradient(90deg, transparent, transparent 20px, #4A5D3F 20px, #4A5D3F 21px)`
            }}
          ></div>

          <div className="space-y-6 relative z-10">
            {/* Operation Name */}
            <div>
              <label htmlFor="operation-name" className="block mb-2 text-sm uppercase tracking-widest text-foreground/90">
                <span className="inline-block w-2 h-2 bg-accent mr-2"></span>
                Operation Name
              </label>
              <input
                id="operation-name"
                type="text"
                value={operationName}
                onChange={(e) => setOperationName(e.target.value)}
                placeholder="e.g., STEEL THUNDER"
                className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:ring-0 focus:border-accent text-foreground placeholder:text-muted-foreground/50 uppercase tracking-wide"
                autoFocus
              />
            </div>

            {/* Operation Type */}
            <div>
              <label htmlFor="operation-type" className="block mb-2 text-sm uppercase tracking-widest text-foreground/90">
                <span className="inline-block w-2 h-2 bg-accent mr-2"></span>
                Operation Type
              </label>
              <div className="relative">
                <select
                  id="operation-type"
                  value={operationType}
                  onChange={(e) => setOperationType(e.target.value)}
                  className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:ring-0 focus:border-accent text-foreground appearance-none cursor-pointer uppercase tracking-wide"
                >
                  <option value="Recon">Recon</option>
                  <option value="Assault">Assault</option>
                  <option value="Defense">Defense</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
              </div>
            </div>

            {/* Brief Description */}
            <div>
              <label htmlFor="description" className="block mb-2 text-sm uppercase tracking-widest text-foreground/90">
                <span className="inline-block w-2 h-2 bg-accent mr-2"></span>
                Brief Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter operational objectives and strategic overview..."
                rows={4}
                className="w-full px-4 py-3 bg-input-background border-2 border-border rounded-sm focus:outline-none focus:ring-0 focus:border-accent text-foreground placeholder:text-muted-foreground/50 resize-none"
              />
            </div>
          </div>

          {/* Divider line */}
          <div className="my-6 h-px bg-gradient-to-r from-transparent via-border to-transparent"></div>

          {/* Submit Button */}
          <div className="flex justify-end gap-3">
            <button
              type="submit"
              disabled={!operationName.trim()}
              className="px-8 py-3 bg-accent text-accent-foreground border-2 border-[#3D2817] rounded-sm hover:bg-accent/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest text-sm relative overflow-hidden group"
            >
              <span className="relative z-10">Initialize Operation</span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            </button>
          </div>

          {/* Bottom border accent */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent to-transparent"></div>
        </form>
      </div>
    </div>
  );
}