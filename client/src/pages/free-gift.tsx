
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Gift, Check, Lock, Home, X, Play } from "lucide-react";
import { useLocation } from "wouter";
import { useTelegram } from "@/hooks/use-telegram";

declare const show_8914235: (() => Promise<void>) | undefined;
declare const show_10290621: (() => Promise<void>) | undefined;

export default function FreeGiftPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showSidebar, setShowSidebar] = useState(false);
  const { user: telegramUser, webApp } = useTelegram();
  const [user, setUser] = useState<any>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [adCooldown, setAdCooldown] = useState(0);

  // Authenticate user on mount
  useEffect(() => {
    const authenticateUser = async () => {
      if (!telegramUser) {
        setIsAuthenticating(false);
        return;
      }

      try {
        const response = await apiRequest("POST", "/api/auth/telegram", {
          telegramId: telegramUser.id,
          username: telegramUser.username || `user_${telegramUser.id}`,
          firstName: telegramUser.first_name || "User",
          lastName: telegramUser.last_name || null,
          referralCode: null,
        });

        setUser(response.user);
      } catch (error) {
        console.error("Authentication error:", error);
      } finally {
        setIsAuthenticating(false);
      }
    };

    authenticateUser();
  }, [telegramUser]);

  // Ad cooldown timer
  useEffect(() => {
    if (adCooldown > 0) {
      const timer = setTimeout(() => {
        setAdCooldown(adCooldown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [adCooldown]);

  const { data: giftSettings, isLoading: settingsLoading, error: settingsError } = useQuery<any>({
    queryKey: ["/api/free-gift/settings"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/free-gift/settings");
      return response;
    },
    enabled: !!user,
    staleTime: 1000 * 60 * 5,
    retry: 2,
  });

  const { data: userProgress, isLoading: progressLoading, error: progressError } = useQuery<any>({
    queryKey: ["/api/free-gift/progress", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const response = await apiRequest("GET", `/api/free-gift/progress/${user.id}`);
      return response;
    },
    enabled: !!user?.id,
    staleTime: 1000 * 30,
    retry: 2,
  });

  const watchAdMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/free-gift/watch-ad", { userId: user?.id }),
    onSuccess: async (data: any) => {
      await queryClient.invalidateQueries({ queryKey: ["/api/free-gift/progress", user?.id] });
      
      // Refresh user data
      const userData = await apiRequest("GET", `/api/user/${user.id}`);
      setUser(userData.user);
    },
    onError: (error: any) => {
      toast({ 
        title: "خطأ", 
        description: error.message || "فشل في مشاهدة الإعلان", 
        variant: "destructive" 
      });
    },
  });

  const claimGiftMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/free-gift/claim", { userId: user?.id }),
    onSuccess: async (data: any) => {
      toast({ 
        title: "مبروك! 🎉", 
        description: `لقد حصلت على ${data.reward} نقطة كهدية!`,
      });
      await queryClient.invalidateQueries({ queryKey: ["/api/free-gift/progress", user?.id] });
      
      // Refresh user data
      const userData = await apiRequest("GET", `/api/user/${user.id}`);
      setUser(userData.user);
    },
    onError: (error: any) => {
      toast({ 
        title: "خطأ", 
        description: error.message || "فشل في استلام الهدية", 
        variant: "destructive" 
      });
    },
  });

  const settings = giftSettings?.settings;
  const progress = userProgress?.progress;

  const isLoading = isAuthenticating || settingsLoading || (user?.id && progressLoading);

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto bg-gradient-to-b from-purple-50 to-pink-50 min-h-screen">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4">
          <div className="flex items-center">
            <button onClick={() => setLocation("/")} className="mr-3">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-2">
              <Gift className="w-6 h-6" />
              <h1 className="text-xl font-bold">Free Gift</h1>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user && !isAuthenticating) {
    return (
      <div className="max-w-md mx-auto bg-gradient-to-b from-purple-50 to-pink-50 min-h-screen">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4">
          <div className="flex items-center">
            <button onClick={() => setLocation("/")} className="mr-3">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-2">
              <Gift className="w-6 h-6" />
              <h1 className="text-xl font-bold">هدية مجانية</h1>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center p-6">
            <p className="text-gray-600">الرجاء فتح التطبيق من Telegram</p>
            <Button onClick={() => setLocation("/")} className="mt-4">
              الرئيسية
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (settingsError || progressError) {
    return (
      <div className="max-w-md mx-auto bg-gradient-to-b from-purple-50 to-pink-50 min-h-screen">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4">
          <div className="flex items-center">
            <button onClick={() => setLocation("/")} className="mr-3">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-2">
              <Gift className="w-6 h-6" />
              <h1 className="text-xl font-bold">Free Gift</h1>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center p-6">
            <p className="text-red-600 mb-4">Error loading free gift data</p>
            <Button onClick={() => window.location.reload()}>
              Reload
            </Button>
            <Button variant="outline" onClick={() => setLocation("/")} className="ml-2">
              Go Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!settings || !settings.isActive) {
    return (
      <div className="max-w-md mx-auto bg-gradient-to-b from-purple-50 to-pink-50 min-h-screen">
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button onClick={() => setLocation("/")} className="mr-3">
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div className="flex items-center space-x-2">
                <Gift className="w-6 h-6" />
                <h1 className="text-xl font-bold">Free Gift</h1>
              </div>
            </div>
            <button onClick={() => setShowSidebar(true)} className="p-2">
              <Home className="w-6 h-6" />
            </button>
          </div>
        </div>
        
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center p-6">
            <div className="w-20 h-20 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-4">
              <Gift className="w-10 h-10 text-gray-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-700 mb-2">No Gift Available</h2>
            <p className="text-gray-500 mb-6">There's no free gift available right now. Check back later!</p>
            <Button onClick={() => setLocation("/")} className="bg-gradient-to-r from-purple-500 to-pink-500">
              <Home className="w-4 h-4 mr-2" />
              Go to Home
            </Button>
          </div>
        </div>

        {showSidebar && (
          <div className="fixed inset-0 z-50">
            <div className="absolute inset-0 bg-black/50" onClick={() => setShowSidebar(false)}></div>
            <div className="absolute right-0 top-0 h-full w-64 bg-white shadow-lg p-4">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-lg">Menu</h3>
                <button onClick={() => setShowSidebar(false)}>
                  <X className="w-6 h-6" />
                </button>
              </div>
              <nav className="space-y-2">
                <button 
                  onClick={() => { setShowSidebar(false); setLocation("/"); }}
                  className="w-full text-left p-3 rounded-lg hover:bg-gray-100 flex items-center"
                >
                  <Home className="w-5 h-5 mr-3" />
                  Home
                </button>
              </nav>
            </div>
          </div>
        )}
      </div>
    );
  }

  const canClaimGift = progress?.canClaim || false;
  const hasClaimed = progress?.hasClaimed || false;
  const friendsProgress = progress?.friendsInvited || 0;
  const adsProgress = progress?.adsWatched || 0;
  const friendsRequired = settings?.friendsRequired || 0;
  const adsRequired = settings?.adsRequired || 0;

  const friendsComplete = friendsRequired === 0 || friendsProgress >= friendsRequired;
  const adsComplete = adsRequired === 0 || adsProgress >= adsRequired;

  return (
    <div className="max-w-md mx-auto bg-gradient-to-b from-purple-50 to-pink-50 min-h-screen pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button onClick={() => setLocation("/")} className="ml-3">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-2 space-x-reverse">
              <Gift className="w-6 h-6" />
              <h1 className="text-xl font-bold">هدية مجانية</h1>
            </div>
          </div>
          <button onClick={() => setShowSidebar(true)} className="p-2">
            <Home className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Gift Reward Display */}
        <div className="bg-white rounded-2xl p-6 text-center shadow-lg border-2 border-yellow-300">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mb-4 animate-bounce shadow-lg">
            <Gift className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            🎁 {settings?.rewardPoints?.toLocaleString() || 0} نقطة
          </h2>
          <p className="text-gray-600 text-lg">أكمل المهام أدناه واحصل على الهدية!</p>
        </div>

        {/* Conditions */}
        <div className="bg-white rounded-2xl p-5 shadow-lg">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center text-lg">
            <span className="ml-2">📋</span> الشروط المطلوبة
          </h3>

          {/* Friends Condition */}
          {friendsRequired > 0 && (
            <div className="mb-5 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2 space-x-reverse">
                  {friendsComplete ? (
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <Check className="w-5 h-5 text-white" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                      <Lock className="w-5 h-5 text-gray-600" />
                    </div>
                  )}
                  <span className="font-bold text-gray-800">دعوة {friendsRequired} أصدقاء</span>
                </div>
                <span className={`text-sm font-bold px-3 py-1 rounded-full ${friendsComplete ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                  {friendsProgress}/{friendsRequired}
                </span>
              </div>
              <Progress value={(friendsProgress / friendsRequired) * 100} className="h-3 bg-gray-200" />
            </div>
          )}

          {/* Ads Condition */}
          {adsRequired > 0 && (
            <div className="bg-gradient-to-r from-orange-50 to-pink-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2 space-x-reverse">
                  {adsComplete ? (
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <Check className="w-5 h-5 text-white" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                      <Lock className="w-5 h-5 text-gray-600" />
                    </div>
                  )}
                  <span className="font-bold text-gray-800">مشاهدة {adsRequired} إعلان</span>
                </div>
                <span className={`text-sm font-bold px-3 py-1 rounded-full ${adsComplete ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                  {adsProgress}/{adsRequired}
                </span>
              </div>
              <Progress value={(adsProgress / adsRequired) * 100} className="h-3 bg-gray-200" />
            </div>
          )}

          {/* No requirements message */}
          {friendsRequired === 0 && adsRequired === 0 && (
            <p className="text-gray-600 text-center text-lg">لا توجد شروط - استلم هديتك الآن!</p>
          )}
        </div>

        {/* Watch Ads Section */}
        {adsRequired > 0 && !adsComplete && (
          <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-5 shadow-lg border-2 border-purple-300">
            <h3 className="font-bold text-gray-800 mb-3 flex items-center text-lg">
              <span className="ml-2">📺</span> شاهد الإعلانات
            </h3>
            <div className="bg-white rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-700 font-medium">التقدم:</span>
                <span className="font-bold text-purple-600">{adsProgress} / {adsRequired}</span>
              </div>
              <Progress value={(adsProgress / adsRequired) * 100} className="h-2 mb-2" />
              <p className="text-sm text-gray-500 text-center">
                {adsRequired - adsProgress} إعلان متبقي
              </p>
            </div>
            <p className="text-sm text-gray-700 mb-4 text-center bg-white rounded-lg p-3">
              شاهد الإعلانات لتحقيق الشرط
            </p>
            <Button
              onClick={() => {
                if (typeof show_10290621 === 'function') {
                  show_10290621()
                    .then(() => {
                      // Reward the user after watching the ad
                      watchAdMutation.mutate();
                      setAdCooldown(10); // Start 10 second cooldown
                    })
                    .catch((err: Error) => {
                      console.error("Ad failed to show:", err);
                      toast({
                        title: "خطأ في الإعلان",
                        description: "لم نتمكن من تحميل الإعلان. حاول مرة أخرى.",
                        variant: "destructive"
                      });
                    });
                } else {
                  watchAdMutation.mutate();
                  setAdCooldown(10); // Start 10 second cooldown
                }
              }}
              disabled={watchAdMutation.isPending || adsComplete || adCooldown > 0}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white font-bold py-4 text-lg shadow-lg disabled:opacity-50"
            >
              {watchAdMutation.isPending ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white ml-2"></div>
                  جاري التحميل...
                </span>
              ) : adsComplete ? (
                <span className="flex items-center justify-center">
                  <Check className="w-5 h-5 ml-2" />
                  اكتمل! ✅
                </span>
              ) : adCooldown > 0 ? (
                <span className="flex items-center justify-center">
                  ⏱️ انتظر {adCooldown} ثانية
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <Play className="w-5 h-5 ml-2" />
                  شاهد إعلان الآن
                </span>
              )}
            </Button>
          </div>
        )}

        {/* Claim Gift Button */}
        <div className="bg-white rounded-2xl p-5 shadow-lg">
          {hasClaimed ? (
            <div className="text-center py-4">
              <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-3">
                <Check className="w-10 h-10 text-green-600" />
              </div>
              <p className="text-green-600 font-bold text-xl">تم استلام الهدية! 🎉</p>
              <p className="text-gray-500 text-sm mt-2">شكراً لمشاركتك</p>
            </div>
          ) : canClaimGift ? (
            <Button
              onClick={() => claimGiftMutation.mutate()}
              disabled={claimGiftMutation.isPending}
              className="w-full bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 hover:opacity-90 text-white font-bold text-xl py-8 shadow-2xl animate-pulse"
            >
              {claimGiftMutation.isPending ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white ml-2"></div>
                  جاري الاستلام...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <Gift className="w-6 h-6 ml-2" />
                  🎁 استلم هديتك الآن! 🎁
                </span>
              )}
            </Button>
          ) : (
            <div className="text-center py-4">
              <div className="w-20 h-20 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-3">
                <Lock className="w-10 h-10 text-gray-400" />
              </div>
              <p className="text-gray-500 font-bold text-lg">أكمل الشروط أولاً</p>
              <p className="text-gray-400 text-sm mt-2">
                {!friendsComplete && friendsRequired > 0 && `دعوة ${friendsRequired - friendsProgress} صديق`}
                {!friendsComplete && friendsRequired > 0 && !adsComplete && adsRequired > 0 && " و "}
                {!adsComplete && adsRequired > 0 && `مشاهدة ${adsRequired - adsProgress} إعلان`}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Sidebar */}
      {showSidebar && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowSidebar(false)}></div>
          <div className="absolute right-0 top-0 h-full w-64 bg-white shadow-lg p-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg">Menu</h3>
              <button onClick={() => setShowSidebar(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>
            <nav className="space-y-2">
              <button 
                onClick={() => { setShowSidebar(false); setLocation("/"); }}
                className="w-full text-left p-3 rounded-lg hover:bg-gray-100 flex items-center"
              >
                <Home className="w-5 h-5 mr-3" />
                Home
              </button>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
