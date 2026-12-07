import { Link, useLocation } from 'react-router-dom';
import { Shield, Upload, LayoutDashboard } from 'lucide-react';
import clsx from 'clsx';

const Navbar = () => {
  const location = useLocation();

  const navLinks = [
    { name: 'Upload', path: '/', icon: Upload },
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard }
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-10">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-indigo-600" />
            <span className="font-bold text-xl text-slate-800 tracking-tight">SecureDocs</span>
          </Link>
          <div className="flex space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={clsx(
                    'flex items-center space-x-1 px-4 py-2 rounded-md text-sm font-medium transition-colors',
                    isActive 
                      ? 'bg-indigo-50 text-indigo-700' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
