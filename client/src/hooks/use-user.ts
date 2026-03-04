import { useQuery } from "@tanstack/react-query";
import { useTelegram } from "./use-telegram";
import { apiRequest } from "@/lib/queryClient";
import { User } from "@shared/schema";

export function useUser() {
  const { user: telegramUser, getReferralCode, getInitData } = useTelegram();

  return useQuery<{ user: User }>({
    queryKey: ["/api/auth/telegram", telegramUser?.id],
    queryFn: async () => {
      if (!telegramUser?.id) throw new Error("No Telegram user ID");

      const referralCode = getReferralCode();
      const initData = getInitData();
      console.log("Authenticating with referral code:", referralCode);

      const response = await apiRequest("POST", "/api/auth/telegram", {
        telegramId: telegramUser.id,
        username: telegramUser.username || `user_${telegramUser.id}`,
        firstName: telegramUser.first_name || "User",
        lastName: telegramUser.last_name || null,
        referralCode,
        initData, // إرسال initData للتحقق
      });

      if (!response.ok) throw new Error("Failed to authenticate with Telegram");
      return response.json();
    },
    enabled: !!telegramUser, // Only run query if telegramUser exists
    staleTime: Infinity, // Keep data fresh
    gcTime: 0, // Don't cache old data
  });
}