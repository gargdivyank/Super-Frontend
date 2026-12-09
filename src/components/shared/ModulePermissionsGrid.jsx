import React from 'react';
import { LayoutGrid } from 'lucide-react';

const ModulePermissionsGrid = ({
  permissionsList,
  selectedPermissions = [],
  register,
  subtitle = 'Select the modules this sub admin can access',
  emptyText = 'No module permissions available to assign.',
}) => (
  <div className="pt-2 border-t border-gray-100">
    <div className="flex items-center gap-3 mb-4 pt-2">
      <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
        <LayoutGrid className="h-4 w-4" />
      </div>
      <div>
        <h4 className="text-sm font-bold text-gray-900">Module Permissions</h4>
        <p className="text-xs text-gray-500">{subtitle}</p>
      </div>
    </div>

    {permissionsList.length > 0 ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {permissionsList.map((permission) => {
          const PermIcon = permission.Icon || LayoutGrid;
          const isChecked =
            Array.isArray(selectedPermissions) &&
            selectedPermissions.includes(permission.key);
          return (
            <label
              key={permission.key}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 cursor-pointer transition-all ${
                isChecked
                  ? 'border-blue-200 bg-blue-50/40 text-gray-900 shadow-[0_1px_2px_rgba(37,99,235,0.06)]'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <PermIcon
                  className={`h-4 w-4 shrink-0 ${
                    isChecked ? 'text-blue-600' : 'text-gray-400'
                  }`}
                />
                <span className="text-xs font-medium truncate">{permission.label}</span>
              </span>
              <input
                type="checkbox"
                value={permission.key}
                {...register('permissions')}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 shrink-0"
              />
            </label>
          );
        })}
      </div>
    ) : (
      <p className="text-sm text-gray-500">{emptyText}</p>
    )}
  </div>
);

export default ModulePermissionsGrid;
