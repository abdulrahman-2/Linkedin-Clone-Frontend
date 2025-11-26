import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { Link, useParams } from "react-router-dom";
import {
  Loader,
  MessageCircle,
  Send,
  Share2,
  ThumbsUp,
  Trash2,
  UserPlus,
  Clock,
  UserCheck,
  X,
  Check,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

import PostAction from "./PostAction";

const Post = ({ post }) => {
  const { postId } = useParams();

  const { data: authUser } = useQuery({ queryKey: ["authUser"] });
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [comments, setComments] = useState(post.comments || []);
  const isOwner = authUser._id === post.author._id;
  const isLiked = post.likes.includes(authUser._id);

  const queryClient = useQueryClient();

  const { mutate: deletePost, isPending: isDeletingPost } = useMutation({
    mutationFn: async () => {
      await axiosInstance.delete(`/posts/delete/${post._id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Post deleted successfully");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const { mutate: createComment, isPending: isAddingComment } = useMutation({
    mutationFn: async (newComment) => {
      await axiosInstance.post(`/posts/${post._id}/comment`, {
        content: newComment,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Comment added successfully");
    },
    onError: (err) => {
      toast.error(err.response.data.message || "Failed to add comment");
    },
  });

  const { mutate: likePost, isPending: isLikingPost } = useMutation({
    mutationFn: async () => {
      await axiosInstance.post(`/posts/${post._id}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
    },
  });

  const { data: connectionStatus, isLoading: isConnectionStatusLoading } =
    useQuery({
      queryKey: ["connectionStatus", post.author._id],
      queryFn: () =>
        axiosInstance.get(`/connections/status/${post.author._id}`),
      enabled: !!authUser && !isOwner,
    });

  const { mutate: sendConnectionRequest, isPending: isSendingConnection } =
    useMutation({
      mutationFn: () =>
        axiosInstance.post(`/connections/request/${post.author._id}`),
      onSuccess: () => {
        toast.success("Connection request sent successfully");
        queryClient.invalidateQueries({
          queryKey: ["connectionStatus", post.author._id],
        });
      },
      onError: (error) => {
        toast.error(
          error.response?.data?.message || "Failed to send connection request"
        );
      },
    });

  const { mutate: cancelConnectionRequest, isPending: isCancellingRequest } =
    useMutation({
      mutationFn: () =>
        axiosInstance.delete(`/connections/request/${post.author._id}`),
      onSuccess: () => {
        toast.success("Connection request cancelled");
        queryClient.invalidateQueries({
          queryKey: ["connectionStatus", post.author._id],
        });
      },
      onError: (error) => {
        toast.error(
          error.response?.data?.message || "Failed to cancel connection request"
        );
      },
    });

  const { mutate: acceptConnectionRequest, isPending: isAcceptingRequest } =
    useMutation({
      mutationFn: (requestId) =>
        axiosInstance.put(`/connections/accept/${requestId}`),
      onSuccess: () => {
        toast.success("Connection request accepted");
        queryClient.invalidateQueries({
          queryKey: ["connectionStatus", post.author._id],
        });
      },
      onError: (error) => {
        toast.error(
          error.response?.data?.error || "Failed to accept connection request"
        );
      },
    });

  const { mutate: rejectConnectionRequest, isPending: isRejectingRequest } =
    useMutation({
      mutationFn: (requestId) =>
        axiosInstance.put(`/connections/reject/${requestId}`),
      onSuccess: () => {
        toast.success("Connection request rejected");
        queryClient.invalidateQueries({
          queryKey: ["connectionStatus", post.author._id],
        });
      },
      onError: (error) => {
        toast.error(
          error.response?.data?.error || "Failed to reject connection request"
        );
      },
    });

  const renderConnectionButton = () => {
    if (isOwner) return null;

    if (isConnectionStatusLoading) {
      return (
        <button
          className="px-3 py-1 rounded-full text-xs bg-gray-200 text-gray-500 flex items-center"
          disabled
        >
          <Loader size={14} className="animate-spin mr-1" />
          Loading...
        </button>
      );
    }

    const status = connectionStatus?.data?.status;
    const requestId = connectionStatus?.data?.requestId;

    switch (status) {
      case "connected":
        return (
          <button
            className="px-3 py-1 rounded-full text-xs bg-green-500 text-white flex items-center"
            disabled
          >
            <UserCheck size={14} className="mr-1" />
            Connected
          </button>
        );
      case "pending":
        return (
          <button
            className="px-3 py-1 rounded-full text-xs bg-yellow-500 text-white flex items-center hover:bg-yellow-600 transition-colors"
            onClick={() => {
              if (!isCancellingRequest) {
                cancelConnectionRequest();
              }
            }}
            disabled={isCancellingRequest}
          >
            {isCancellingRequest ? (
              <Loader size={14} className="animate-spin mr-1" />
            ) : (
              <Clock size={14} className="mr-1" />
            )}
            Pending
          </button>
        );
      case "received":
        return (
          <div className="flex items-center gap-1">
            <button
              className="rounded-full p-1 flex items-center justify-center bg-green-500 hover:bg-green-600 text-white"
              onClick={() => {
                if (!isAcceptingRequest && requestId) {
                  acceptConnectionRequest(requestId);
                }
              }}
              disabled={isAcceptingRequest}
            >
              {isAcceptingRequest ? (
                <Loader size={14} className="animate-spin" />
              ) : (
                <Check size={14} />
              )}
            </button>
            <button
              className="rounded-full p-1 flex items-center justify-center bg-red-500 hover:bg-red-600 text-white"
              onClick={() => {
                if (!isRejectingRequest && requestId) {
                  rejectConnectionRequest(requestId);
                }
              }}
              disabled={isRejectingRequest}
            >
              {isRejectingRequest ? (
                <Loader size={14} className="animate-spin" />
              ) : (
                <X size={14} />
              )}
            </button>
          </div>
        );
      default:
        return (
          <button
            className="px-3 py-1 rounded-full text-xs border border-primary text-primary hover:bg-primary hover:text-white transition-colors duration-200 flex items-center"
            onClick={() => {
              if (!isSendingConnection) {
                sendConnectionRequest();
              }
            }}
            disabled={isSendingConnection}
          >
            {isSendingConnection ? (
              <Loader size={14} className="animate-spin mr-1" />
            ) : (
              <UserPlus size={14} className="mr-1" />
            )}
            Connect
          </button>
        );
    }
  };

  const handleDeletePost = () => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    deletePost();
  };

  const handleLikePost = async () => {
    if (isLikingPost) return;
    likePost();
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (newComment.trim()) {
      createComment(newComment);
      setNewComment("");
      setComments([
        ...comments,
        {
          content: newComment,
          user: {
            _id: authUser._id,
            name: authUser.name,
            profilePicture: authUser.profilePicture,
          },
          createdAt: new Date(),
        },
      ]);
    }
  };

  return (
    <div className="bg-secondary rounded-lg shadow mb-4">
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Link to={`/profile/${post?.author?.username}`}>
              <img
                src={post.author.profilePicture || "/avatar.png"}
                alt={post.author.name}
                className="size-10 rounded-full mr-3"
              />
            </Link>

            <div>
              <Link to={`/profile/${post?.author?.username}`}>
                <h3 className="font-semibold">{post.author.name}</h3>
              </Link>
              <p className="text-xs text-info">{post.author.headline}</p>
              <p className="text-xs text-info">
                {formatDistanceToNow(new Date(post.createdAt), {
                  addSuffix: true,
                })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isOwner && renderConnectionButton()}
            {isOwner && (
              <button
                onClick={handleDeletePost}
                className="text-red-500 hover:text-red-700"
              >
                {isDeletingPost ? (
                  <Loader size={18} className="animate-spin" />
                ) : (
                  <Trash2 size={18} />
                )}
              </button>
            )}
          </div>
        </div>
        <p className="mb-4">{post.content}</p>
        {post.image && (
          <img
            src={post.image}
            alt="Post content"
            className="rounded-lg w-full mb-4"
          />
        )}

        <div className="flex justify-between text-info">
          <PostAction
            icon={
              <ThumbsUp
                size={18}
                className={isLiked ? "text-blue-500  fill-blue-300" : ""}
              />
            }
            text={`Like (${post.likes.length})`}
            onClick={handleLikePost}
          />

          <PostAction
            icon={<MessageCircle size={18} />}
            text={`Comment (${comments.length})`}
            onClick={() => setShowComments(!showComments)}
          />
          <PostAction icon={<Share2 size={18} />} text="Share" />
        </div>
      </div>

      {showComments && (
        <div className="px-4 pb-4">
          <div className="mb-4 max-h-60 overflow-y-auto">
            {comments.map((comment) => (
              <div
                key={comment._id}
                className="mb-2 bg-base-100 p-2 rounded flex items-start"
              >
                <img
                  src={comment.user.profilePicture || "/avatar.png"}
                  alt={comment.user.name}
                  className="w-8 h-8 rounded-full mr-2 flex-shrink-0"
                />
                <div className="flex-grow">
                  <div className="flex items-center mb-1">
                    <span className="font-semibold mr-2">
                      {comment.user.name}
                    </span>
                    <span className="text-xs text-info">
                      {formatDistanceToNow(new Date(comment.createdAt))}
                    </span>
                  </div>
                  <p>{comment.content}</p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddComment} className="flex items-center">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-grow p-2 rounded-l-full bg-base-100 focus:outline-none focus:ring-2 focus:ring-primary"
            />

            <button
              type="submit"
              className="bg-primary text-white p-2 rounded-r-full hover:bg-primary-dark transition duration-300"
              disabled={isAddingComment}
            >
              {isAddingComment ? (
                <Loader size={18} className="animate-spin" />
              ) : (
                <Send size={18} />
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
export default Post;
