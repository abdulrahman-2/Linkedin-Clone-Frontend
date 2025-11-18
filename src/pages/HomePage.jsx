import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "../lib/axios";
import Sidebar from "../components/Sidebar";
import PostCreation from "../components/PostCreation";
import Post from "../components/Post";
import { Users } from "lucide-react";
import RecommendedUser from "../components/RecommendedUser";
import PostsLoader from "../components/PostsLoader";

const HomePage = () => {
  const { data: authUser } = useQuery({ queryKey: ["authUser"] });

  const { data: recommendedUsers } = useQuery({
    queryKey: ["recommendedUsers"],
    queryFn: async () => {
      const res = await axiosInstance.get("/users/suggestions");
      return res.data;
    },
  });

  const {
    data: posts,
    isLoading: postsLoading,
    isError: postsError,
  } = useQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      const res = await axiosInstance.get("/posts");
      return res.data;
    },
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div className="hidden lg:block lg:col-span-1">
        <Sidebar user={authUser} />
      </div>

      <div className="col-span-1 lg:col-span-2 order-first lg:order-none">
        <PostCreation user={authUser} />

        {/* Loading State */}
        {postsLoading && <PostsLoader />}

        {/* Error State */}
        {postsError && (
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-red-500 mb-4">
              <Users size={48} className="mx-auto" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Failed to load posts</h3>
            <p className="text-gray-600 mb-4">Please try again later</p>
            <button
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        )}

        {/* Success State */}
        {!postsLoading && !postsError && (
          <>
            {posts?.map((post) => (
              <Post key={post._id} post={post} />
            ))}

            {posts?.length === 0 && (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <div className="mb-6">
                  <Users size={64} className="mx-auto text-blue-500" />
                </div>
                <h2 className="text-2xl font-bold mb-4 text-gray-800">
                  No Posts Yet
                </h2>
                <p className="text-gray-600 mb-6">
                  Connect with others to start seeing posts in your feed!
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Recommended Users with loading state */}
      <div className="col-span-1 lg:col-span-1 hidden lg:block">
        <div className="bg-secondary rounded-lg shadow p-4">
          <h2 className="font-semibold mb-4">People you may know</h2>

          {/* Loading state for recommended users */}
          {!recommendedUsers && (
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="skeleton w-10 h-10 rounded-full"></div>
                  <div className="flex-1">
                    <div className="skeleton h-3 w-20 mb-1"></div>
                    <div className="skeleton h-2 w-16"></div>
                  </div>
                  <div className="skeleton w-16 h-8 rounded"></div>
                </div>
              ))}
            </div>
          )}

          {/* Success state for recommended users */}
          {recommendedUsers?.map((user) => (
            <RecommendedUser key={user._id} user={user} />
          ))}

          {/* Empty state for recommended users */}
          {recommendedUsers?.length === 0 && (
            <p className="text-gray-500 text-sm text-center py-4">
              No recommendations available
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
export default HomePage;
