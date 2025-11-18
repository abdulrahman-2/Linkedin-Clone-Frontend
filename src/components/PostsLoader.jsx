const PostsLoader = () => (
  <div className="space-y-4">
    {/* Skeleton for posts */}
    {[1, 2, 3].map((item) => (
      <div key={item} className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="skeleton w-12 h-12 rounded-full shrink-0"></div>
          <div className="flex flex-col gap-2">
            <div className="skeleton h-4 w-32"></div>
            <div className="skeleton h-3 w-24"></div>
          </div>
        </div>
        <div className="skeleton h-4 w-full mb-2"></div>
        <div className="skeleton h-4 w-3/4"></div>
        <div className="mt-4 flex gap-4">
          <div className="skeleton h-8 w-20"></div>
          <div className="skeleton h-8 w-20"></div>
          <div className="skeleton h-8 w-20"></div>
        </div>
      </div>
    ))}
  </div>
);

export default PostsLoader;
