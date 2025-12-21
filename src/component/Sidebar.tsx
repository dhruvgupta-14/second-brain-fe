import { useContext } from 'react';
import {
  Home,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  X
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

interface SideBarProps {
  expanded: boolean;
  setExpanded: (expanded: boolean) => void;
  isMobileOpen?: boolean;
  setIsMobileOpen?: (open: boolean) => void;
}

const Sidebar = ({ expanded, setExpanded, isMobileOpen = false, setIsMobileOpen }: SideBarProps) => {
  const apiKey = import.meta.env.VITE_API_KEY;
  const { firstName, username, avatar } = useContext(AuthContext);
  const navigate = useNavigate();

  const menuItems = [
    { icon: Home, label: 'Dashboard', route: "/" },
    { icon: MessageCircle, label: "Chat", route: "/chat" },
    { icon: User, label: 'Profile', route: "/edit-profile" },
  ];

  const toggleSidebar = () => {
    setExpanded(!expanded);
  };

  const closeMobileSidebar = () => {
    if (setIsMobileOpen) {
      setIsMobileOpen(false);
    }
  };

  const handleNavigate = (route: string) => {
    navigate(route);
    // Close mobile sidebar after navigation
    closeMobileSidebar();
  };

  const Logout = async () => {
    try {
      const response = await axios.get(`${apiKey}/logout`, {
        withCredentials: true
      });
      if (response.data.success) {
        toast.success("Logged out successfully");
        closeMobileSidebar(); // Close mobile sidebar
        navigate("/login");
      }
    } catch (error) {
      toast.error("Error logging out");
    }
  };

  return (
    <>
      {/* Sidebar */}
      <div className={`
        fixed top-0 left-0 h-full bg-gradient-to-b from-slate-50 to-slate-100
        border-r border-slate-200 backdrop-blur-xl shadow-2xl z-50
        transition-all duration-300 ease-in-out
        ${expanded ? 'w-64' : 'w-16'}
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>

        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          {/* Mobile close button */}
          <button
            onClick={closeMobileSidebar}
            className="lg:hidden absolute top-4 right-4 text-slate-600 hover:text-slate-800 transition-colors"
          >
            <X size={20} />
          </button>

          <div className={`flex items-center space-x-3 ${!expanded && 'justify-center'}`}>
            {/* Logo Image */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
              <img
                src="/logo.png"
                alt="Second Brain Logo"
                className="relative w-8 h-8 rounded-2xl object-cover shadow-lg ring-1 ring-white/20"
              />
            </div>
            
            {expanded && (
              <div className="flex flex-col">
                <h1 className=" font-semibold text-lg bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Second Brain
                </h1>
                <p className="text-gray-500 text-xs font-medium">v1.0.1</p>
              </div>
            )}
          </div>

          {/* Desktop toggle button */}
          <button
            onClick={toggleSidebar}
            className="hidden lg:flex items-center justify-center w-6 h-6 text-slate-400 hover:text-slate-800 transition-colors duration-200"
          >
            {expanded ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-1">
          {menuItems.map((item, index) => (
            <div key={index} className="relative group">
              <button
                onClick={() => handleNavigate(item.route)}
                className={`
                  w-full flex items-center space-x-3 px-3 py-3 rounded-xl
                  text-gray-700 hover:bg-gray-100 hover:text-gray-900
                  transition-all duration-200 ease-in-out
                  ${!expanded && 'justify-center'}
                  group-hover:shadow-lg group-hover:scale-105
                `}
              >
                <item.icon size={20} className="flex-shrink-0" />
                {expanded && (
                  <span className="flex-1 text-left font-medium">
                    {item.label}
                  </span>
                )}
              </button>

              {/* Tooltip for collapsed state */}
              {!expanded && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
                  {item.label}
                  <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-slate-800 rotate-45"></div>
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* User Profile Section */}
        <div className="p-4 border-t border-slate-200">
          <div className={`flex items-center space-x-3 ${!expanded && 'justify-center'}`}>
            {avatar.length === 0 ? (
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center shadow-lg ring-2 ring-white/20">
                <span className="text-white font-bold text-sm">
                  {firstName?.charAt(0).toUpperCase() || "U"}
                </span>
              </div>
            ) : (
              <img
                src={avatar}
                alt="User avatar"
                className='w-10 h-10 rounded-full object-cover shadow-lg ring-2 ring-white/20'
              />
            )}

            {expanded && (
              <div className="flex-1 min-w-0">
                <p className="text-gray-800 font-medium text-sm truncate">
                  {firstName || "User"}
                </p>
                <p className="text-gray-500 text-xs truncate">{username}</p>
              </div>
            )}
          </div>

          {/* Logout button - always visible in expanded mode, tooltip in collapsed */}
          {expanded ? (
            <button
              className="w-full mt-3 flex items-center justify-center space-x-2 px-3 py-2 bg-gradient-to-r from-red-50 to-red-100 text-red-700 border border-red-200 rounded-lg hover:from-red-100 hover:to-red-200 hover:text-red-800 transition-all duration-200 shadow-sm hover:shadow-md"
              onClick={Logout}
            >
              <LogOut size={16} />
              <span className="font-medium">Log out</span>
            </button>
          ) : (
            <div className="relative group mt-3">
              <button
                onClick={Logout}
                className="w-full flex items-center justify-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
              >
                <LogOut size={20} />
              </button>
              
              {/* Logout tooltip */}
              <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
                Log out
                <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1 w-2 h-2 bg-slate-800 rotate-45"></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Sidebar;