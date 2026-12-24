import { NavLink } from 'react-router-dom';
import { PANELS } from '../constants/panels.js';
import { cn } from '../utils/cn.js';

export default function Navbar({ activePanel }) {
  return (
    <div className="grid shrink-0 grid-cols-2 gap-2 px-3">
      {PANELS.map((panel) => (
        <NavLink
          key={panel.id}
          to={panel.home}
          className={cn(
            'rounded-lg px-2 py-2 text-center text-xs font-medium',
            activePanel === panel.id ? 'bg-brand text-white' : 'bg-navy-soft text-[#dce6ff] hover:bg-[#293d60]',
          )}
        >
          {panel.label}
        </NavLink>
      ))}
    </div>
  );
}
