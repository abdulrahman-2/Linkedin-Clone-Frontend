import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { axiosInstance } from "../../lib/axios";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Home, LogOut, Search, User, Users } from "lucide-react";

const Navbar = () => {
  const { data: authUser } = useQuery({ queryKey: ["authUser"] });
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);

    return () => clearTimeout(handler);
  }, [searchTerm]);

  const { data: notifications } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => axiosInstance.get("/notifications"),
    enabled: !!authUser,
  });

  const { data: connectionRequests } = useQuery({
    queryKey: ["connectionRequests"],
    queryFn: async () => axiosInstance.get("/connections/requests"),
    enabled: !!authUser,
  });

  const { data: searchResults } = useQuery({
    queryKey: ["userSearch", debouncedSearchTerm],
    queryFn: async () =>
      axiosInstance.get(`/users/search`, {
        params: { query: debouncedSearchTerm },
      }),
    enabled: !!authUser && debouncedSearchTerm.trim().length > 1,
  });

  const { mutate: logout } = useMutation({
    mutationFn: () => axiosInstance.post("/auth/logout"),
    onSuccess: () => {
      queryClient.removeQueries();
      window.location.href = "/login";
    },
    onError: () => {
      queryClient.removeQueries();
      window.location.href = "/login";
    },
  });

  const unreadNotificationCount = notifications?.data.filter(
    (notif) => !notif.read
  ).length;
  const unreadConnectionRequestsCount = connectionRequests?.data?.length;

  return (
    <nav className="bg-secondary shadow-md sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center py-3">
          <div className="flex items-center space-x-4">
            <Link to="/" className="flex items-center gap-1">
              <span className="text-2xl md:text-4xl text-blue-600 font-bold hidden lg:block">
                Linked
              </span>
              <img
                className="h-9 rounded"
                src="/small-logo.png"
                alt="LinkedIn"
              />
            </Link>
          </div>
          <div className="flex-1 flex items-center gap-2 md:gap-6 justify-end">
            {authUser && (
              <div className="relative hidden md:block mr-4 w-64">
                <div className="flex items-center bg-base-100 rounded-full px-3 py-1 border border-gray-300 focus-within:ring-2 focus-within:ring-primary">
                  <Search size={16} className="text-gray-500 mr-2" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    className="bg-transparent outline-none text-sm w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                {debouncedSearchTerm.trim().length > 1 &&
                  searchResults?.data && (
                    <div className="absolute mt-1 w-full bg-secondary rounded-lg shadow-lg max-h-64 overflow-y-auto z-20">
                      {searchResults.data.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-gray-500">
                          No users found
                        </div>
                      ) : (
                        searchResults.data.map((user) => (
                          <button
                            key={user._id}
                            className="w-full flex items-center px-3 py-2 text-sm hover:bg-base-100 text-left"
                            onClick={() => {
                              setSearchTerm("");
                              navigate(`/profile/${user.username}`);
                            }}
                          >
                            <img
                              src={user.profilePicture || "/avatar.png"}
                              alt={user.name}
                              className="w-7 h-7 rounded-full mr-2"
                            />
                            <div className="flex flex-col">
                              <span className="font-medium">{user.name}</span>
                              <span className="text-xs text-info">
                                {user.headline}
                              </span>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  )}
              </div>
            )}
            {authUser ? (
              <>
                {/* Mobile search icon */}
                <button
                  className="md:hidden text-neutral flex flex-col items-center"
                  onClick={() => setShowMobileSearch((prev) => !prev)}
                >
                  <Search size={20} />
                </button>
                <Link
                  to={"/"}
                  className="text-neutral flex flex-col items-center"
                >
                  <Home size={20} />
                  <span className="text-xs hidden md:block">Home</span>
                </Link>
                <Link
                  to="/network"
                  className="text-neutral flex flex-col items-center relative"
                >
                  <Users size={20} />
                  <span className="text-xs hidden md:block">My Network</span>
                  {unreadConnectionRequestsCount > 0 && (
                    <span
                      className="absolute -top-1 -right-1 md:right-4 bg-blue-500 text-white text-xs 
										rounded-full size-3 md:size-4 flex items-center justify-center"
                    >
                      {unreadConnectionRequestsCount}
                    </span>
                  )}
                </Link>
                <Link
                  to="/notifications"
                  className="text-neutral flex flex-col items-center relative"
                >
                  <Bell size={20} />
                  <span className="text-xs hidden md:block">Notifications</span>
                  {unreadNotificationCount > 0 && (
                    <span
                      className="absolute -top-1 -right-1 md:right-4 bg-blue-500 text-white text-xs 
										rounded-full size-3 md:size-4 flex items-center justify-center"
                    >
                      {unreadNotificationCount}
                    </span>
                  )}
                </Link>
                <Link
                  to={`/profile/${authUser.username}`}
                  className="text-neutral flex flex-col items-center"
                >
                  <User size={20} />
                  <span className="text-xs hidden md:block">Me</span>
                </Link>
                <button
                  className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-800"
                  onClick={() => logout()}
                >
                  <LogOut size={20} />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">
                  Sign In
                </Link>
                <Link to="/signup" className="btn btn-primary">
                  Join now
                </Link>
              </>
            )}
          </div>
        </div>
        {/* Mobile search bar & results */}
        {authUser && showMobileSearch && (
          <div className="pb-3 md:hidden">
            <div className="flex items-center bg-base-100 rounded-full px-3 py-1 border border-gray-300 focus-within:ring-2 focus-within:ring-primary">
              <Search size={16} className="text-gray-500 mr-2" />
              <input
                type="text"
                placeholder="Search users..."
                className="bg-transparent outline-none text-sm w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {debouncedSearchTerm.trim().length > 1 && searchResults?.data && (
              <div className="mt-2 bg-secondary rounded-lg shadow-lg max-h-64 overflow-y-auto z-20">
                {searchResults.data.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-gray-500">
                    No users found
                  </div>
                ) : (
                  searchResults.data.map((user) => (
                    <button
                      key={user._id}
                      className="w-full flex items-center px-3 py-2 text-sm hover:bg-base-100 text-left"
                      onClick={() => {
                        setSearchTerm("");
                        setShowMobileSearch(false);
                        navigate(`/profile/${user.username}`);
                      }}
                    >
                      <img
                        src={user.profilePicture || "/avatar.png"}
                        alt={user.name}
                        className="w-7 h-7 rounded-full mr-2"
                      />
                      <div className="flex flex-col">
                        <span className="font-medium">{user.name}</span>
                        <span className="text-xs text-info">
                          {user.headline}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};
export default Navbar;
