import { useState, useEffect } from "react";
import { BellRing, Check } from "lucide-react";

import { Notification } from "@/AxiosService/Apiservice";

import {
  Card,
  EmptyState,
  Loading,
  PageHeader,
  Pill,
} from "@/CoreComponents/primitives";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useSession } from "@/Store/session";
import { formatDate } from "@/CoreComponents/dateUtils";

function NotificationsPage() {
  const { session, userId: currentUserId } = useSession();

  const userId =
    currentUserId || session?.userId || "KRT-1";

  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] =
    useState<string | null>(null);

  const [read, setRead] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    document.title = "Notifications — Kreditly";

    if (userId) {
      getNotifications(userId);
    }
  }, [userId]);

  // ============================
  // GET NOTIFICATIONS
  // ============================
  const getNotifications = async (id: string) => {
    try {
      setIsLoading(true);

      const response =
        await Notification.getNotifications(id);

      console.log(
        "Notifications response ====>",
        response
      );

      const notifications = Array.isArray(response)
        ? response
        : response?.data ?? [];

      setData(notifications);
    } catch (error: any) {
      console.log(
        "Notifications error ====>",
        error
      );

      toast.error(
        error?.message ||
          "Failed to load notifications"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ============================
  // MARK ONE AS READ
  // ============================
  const readNotification = async (id: string) => {
    try {
      setActionLoading(id);

      const response =
        await Notification.readNotification(
          id,
          userId
        );

      console.log(
        "Read notification response ====>",
        response
      );

      // Update local read state
      setRead((previous) => ({
        ...previous,
        [id]: true,
      }));

      // Update notification locally
      setData((previous) =>
        previous.map((notification) =>
          notification.id === id
            ? {
                ...notification,
                unread: false,
              }
            : notification
        )
      );

      toast.success(
        response?.message ||
          "Notification marked as read"
      );
    } catch (error: any) {
      console.log(
        "Read notification error ====>",
        error
      );

      toast.error(
        error?.message ||
          "Failed to mark notification as read"
      );
    } finally {
      setActionLoading(null);
    }
  };

  // ============================
  // MARK ALL AS READ
  // ============================
  const markAllRead = async () => {
    try {
      setActionLoading("all");

      const response =
        await Notification.readAllNotification(
          userId
        );

      console.log(
        "Read all notifications response ====>",
        response
      );

      // Mark all locally as read
      setData((previous) =>
        previous.map((notification) => ({
          ...notification,
          unread: false,
        }))
      );

      // Clear local read tracking
      setRead({});

      toast.success(
        response?.message ||
          "All notifications marked as read"
      );
    } catch (error: any) {
      console.log(
        "Read all notifications error ====>",
        error
      );

      toast.error(
        error?.message ||
          "Failed to mark all notifications as read"
      );
    } finally {
      setActionLoading(null);
    }
  };

  // ============================
  // LOADING
  // ============================
  if (isLoading) {
    return <Loading rows={4} />;
  }

  // ============================
  // EMPTY
  // ============================
  if (!data || data.length === 0) {
    return (
      <EmptyState
        title="No notifications"
        body="You're all caught up."
      />
    );
  }

  // ============================
  // UNREAD COUNT
  // ============================
  const unread = data.filter(
    (notification) =>
      notification.unread &&
      !read[notification.id]
  ).length;

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Everything that needs your attention across both roles."
        action={
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={markAllRead}
            disabled={unread === 0 || actionLoading === "all"}
          >
            <Check className="mr-2 h-4 w-4 shrink-0" />
            {actionLoading === "all" ? "Marking..." : "Mark all read"}
          </Button>
        }
      />

      <div className="mb-4">
        <Pill
          tone={unread ? "warning" : "success"}
        >
          <BellRing className="h-3.5 w-3.5" />

          {unread} unread
        </Pill>
      </div>

      <div className="space-y-3">
        {data.map((n) => {
          const isUnread =
            n.unread && !read[n.id];

          return (
            <Card
              key={n.id}
              className={
                isUnread
                  ? "border-primary/30 bg-primary-soft/40"
                  : ""
              }
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {n.title}
                  </p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    {n.body}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Pill tone={n.tone}>
                    {formatDate(n.time)}
                  </Pill>

                  {isUnread && (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={
                        actionLoading === n.id
                      }
                      onClick={() =>
                        readNotification(n.id)
                      }
                    >
                      {actionLoading === n.id
                        ? "Marking..."
                        : "Mark read"}
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default NotificationsPage;