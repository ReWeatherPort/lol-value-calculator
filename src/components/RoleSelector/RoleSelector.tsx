import React from 'react';
import type { Role } from '../../types';
import { ROLE_PRESETS } from '../../config/rolePresets';

type Props = {
  selectedRole: Role;
  onRoleChange: (role: Role) => void;
};

const RoleSelector: React.FC<Props> = ({ selectedRole, onRoleChange }) => {
  return (
    <div className="flex flex-wrap gap-2 p-4 bg-slate-950/50 border-b border-slate-800">
      <div className="flex items-center gap-2 mr-4">
        <span className="text-sm font-medium text-slate-400">選擇角色：</span>
      </div>
      {ROLE_PRESETS.map((preset) => (
        <button
          key={preset.role}
          onClick={() => onRoleChange(preset.role)}
          className={`
            flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
            transition-all duration-200
            ${
              selectedRole === preset.role
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/50'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }
          `}
          title={preset.description}
        >
          <span className="text-lg">{preset.icon}</span>
          <span>{preset.label}</span>
        </button>
      ))}
    </div>
  );
};

export default RoleSelector;
