import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { Check, Clock, UserCheck, UserPlus, X } from "lucide-react";

const RecommendedUser = ({ user }) => {
  const queryClient = useQueryClient();

  const { data: connectionStatus, isLoading } = useQuery({
    queryKey: ["connectionStatus", user._id],
    queryFn: () => axiosInstance.get(`/connections/status/${user._id}`),
  });

  const { mutate: sendConnectionRequest, isPending: isSending } = useMutation({
    mutationFn: () => axiosInstance.post(`/connections/request/${user._id}`),
    onSuccess: () => {
      toast.success("Connection request sent successfully");
      queryClient.invalidateQueries({
        queryKey: ["connectionStatus", user._id],
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "An error occurred");
    },
  });

  const { mutate: cancelRequest, isPending: isCancelling } = useMutation({
    mutationFn: () => axiosInstance.delete(`/connections/request/${user._id}`),
    onSuccess: () => {
      toast.success("Connection request cancelled");
      queryClient.invalidateQueries({
        queryKey: ["connectionStatus", user._id],
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "An error occurred");
    },
  });

  const { mutate: acceptRequest, isPending: isAccepting } = useMutation({
    mutationFn: (requestId) =>
      axiosInstance.put(`/connections/accept/${requestId}`),
    onSuccess: () => {
      toast.success("Connection request accepted");
      queryClient.invalidateQueries({
        queryKey: ["connectionStatus", user._id],
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "An error occurred");
    },
  });

  const { mutate: rejectRequest, isPending: isRejecting } = useMutation({
    mutationFn: (requestId) =>
      axiosInstance.put(`/connections/reject/${requestId}`),
    onSuccess: () => {
      toast.success("Connection request rejected");
      queryClient.invalidateQueries({
        queryKey: ["connectionStatus", user._id],
      });
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "An error occurred");
    },
  });

  const renderButton = () => {
    if (isLoading) {
      return (
        <button
          className="px-3 py-1 rounded-full text-sm bg-gray-200 text-gray-500"
          disabled
        >
          Loading...
        </button>
      );
    }

    const status = connectionStatus?.data?.status;
    const requestId = connectionStatus?.data?.requestId;

    switch (status) {
      case "pending":
        return (
          <button
            className="px-3 py-1 rounded-full text-sm bg-yellow-500 text-white flex items-center hover:bg-yellow-600 transition-colors"
            onClick={() => {
              if (!isCancelling) {
                cancelRequest();
              }
            }}
            disabled={isCancelling}
          >
            {isCancelling ? (
              <Clock size={16} className="mr-1 animate-spin" />
            ) : (
              <Clock size={16} className="mr-1" />
            )}
            Pending
          </button>
        );
      case "received":
        return (
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => {
                if (!isAccepting && requestId) acceptRequest(requestId);
              }}
              className="rounded-full p-1 flex items-center justify-center bg-green-500 hover:bg-green-600 text-white"
              disabled={isAccepting}
            >
              {isAccepting ? (
                <Clock size={16} className="animate-spin" />
              ) : (
                <Check size={16} />
              )}
            </button>
            <button
              onClick={() => {
                if (!isRejecting && requestId) rejectRequest(requestId);
              }}
              className="rounded-full p-1 flex items-center justify-center bg-red-500 hover:bg-red-600 text-white"
              disabled={isRejecting}
            >
              {isRejecting ? (
                <Clock size={16} className="animate-spin" />
              ) : (
                <X size={16} />
              )}
            </button>
          </div>
        );
      case "connected":
        return (
          <button
            className="px-3 py-1 rounded-full text-sm bg-green-500 text-white flex items-center"
            disabled
          >
            <UserCheck size={16} className="mr-1" />
            Connected
          </button>
        );
      default:
        return (
          <button
            className="px-3 py-1 rounded-full text-sm border border-primary text-primary hover:bg-primary hover:text-white transition-colors duration-200 flex items-center"
            onClick={() => {
              if (!isSending) {
                sendConnectionRequest();
              }
            }}
            disabled={isSending}
          >
            {isSending ? (
              <Clock size={16} className="mr-1 animate-spin" />
            ) : (
              <UserPlus size={16} className="mr-1" />
            )}
            Connect
          </button>
        );
    }
  };

  return (
    <div className="flex items-center justify-between mb-4">
      <Link
        to={`/profile/${user.username}`}
        className="flex items-center flex-grow"
      >
        <img
          src={user.profilePicture || "/avatar.png"}
          alt={user.name}
          className="w-12 h-12 rounded-full mr-3"
        />
        <div>
          <h3 className="font-semibold text-sm">{user.name}</h3>
          <p className="text-xs text-info">{user.headline}</p>
        </div>
      </Link>
      {renderButton()}
    </div>
  );
};
export default RecommendedUser;
