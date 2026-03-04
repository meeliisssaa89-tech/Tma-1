import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TaskManagement } from "@/components/admin/task-management";
import { QuestManagement } from "@/components/admin/quest-management";
import { WalletManagement } from "@/components/admin/wallet-management";
import { UserManagement } from "@/components/admin/user-management";
import { SupportSettingsComponent } from "@/components/admin/support-settings";
import { WithdrawalChannelSettingsComponent } from "@/components/admin/withdrawal-channel-settings";
import { PointsExchangeSettingsComponent } from "@/components/admin/points-exchange-settings";
import { WithdrawalInfoSettingsComponent } from "@/components/admin/withdrawal-info-settings";
import { ExchangeRateInfoSettingsComponent } from "@/components/admin/exchange-rate-info-settings";
import { WelcomeMessageSettings } from "@/components/admin/welcome-message-settings";
import { FreeGiftSettings } from "@/components/admin/free-gift-settings";
import { MandatoryChannelsSettings } from "@/components/admin/mandatory-channels-settings";
import { InvestmentManagement } from "@/components/admin/investment-management";
import { BigTaskManagement } from "@/components/admin/big-task-management";

interface TwoFactorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (code: string) => Promise<boolean>;
  actionName: string;
}

function TwoFactorModal({ isOpen, onClose, onVerify, actionName }: TwoFactorModalProps) {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const success = await onVerify(code);
    
    if (success) {
      setCode("");
      onClose();
    } else {
      toast({
        variant: "destructive",
        title: "خطأ",
        description: "الرمز غير صحيح",
      });
    }
    
    setIsLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>تأكيد العملية</DialogTitle>
          <DialogDescription>
            أدخل رمز التحقق للتأكيد: {actionName}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="000000"
            className="text-center text-2xl tracking-widest"
            maxLength={6}
          />
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              disabled={code.length !== 6 || isLoading}
              className="flex-1"
            >
              {isLoading ? "جاري التحقق..." : "تأكيد"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function SecureAdminPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [twoFactorRequired, setTwoFactorRequired] = useState(false);
  const [showSetup2FA, setShowSetup2FA] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [setupCode, setSetupCode] = useState("");

  const sessionToken = localStorage.getItem("adminSessionToken");

  useEffect(() => {
    const checkAuth = async () => {
      if (!sessionToken) {
        setLocation("/darkcode-x9k7m2-login");
        return;
      }

      try {
        const response = await apiRequest("POST", "/api/darkcode-auth/validate", {
          sessionToken,
        });

        if (response.authenticated) {
          if (response.requires2FA) {
            setTwoFactorRequired(true);
          } else {
            setIsAuthenticated(true);
          }
          
          if (!response.twoFactorEnabled) {
            setShowSetup2FA(true);
          }
        } else {
          localStorage.removeItem("adminSessionToken");
          setLocation("/darkcode-x9k7m2-login");
        }
      } catch {
        localStorage.removeItem("adminSessionToken");
        setLocation("/darkcode-x9k7m2-login");
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [sessionToken, setLocation]);

  const handleSetup2FA = async () => {
    try {
      const response = await apiRequest("POST", "/api/darkcode-auth/setup-2fa", {
        sessionToken,
      });
      setQrCode(response.qrCode);
    } catch {
      toast({
        variant: "destructive",
        title: "خطأ",
        description: "فشل في إعداد التحقق بخطوتين",
      });
    }
  };

  const handleEnable2FA = async () => {
    try {
      const response = await apiRequest("POST", "/api/darkcode-auth/enable-2fa", {
        sessionToken,
        code: setupCode,
      });

      if (response.success) {
        toast({
          title: "تم بنجاح",
          description: "تم تفعيل التحقق بخطوتين",
        });
        setShowSetup2FA(false);
        setQrCode("");
        setSetupCode("");
      }
    } catch {
      toast({
        variant: "destructive",
        title: "خطأ",
        description: "الرمز غير صحيح",
      });
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/darkcode-auth/logout", { sessionToken });
    } catch {}
    localStorage.removeItem("adminSessionToken");
    setLocation("/darkcode-x9k7m2-login");
  };

  const verify2FAForAction = async (code: string): Promise<boolean> => {
    try {
      const response = await apiRequest("POST", "/api/darkcode-auth/verify-action", {
        sessionToken,
        code,
      });
      return response.success;
    } catch {
      return false;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (twoFactorRequired) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-gray-800/90 border-purple-500/30">
          <CardHeader>
            <CardTitle className="text-white text-center">التحقق بخطوتين</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              type="text"
              placeholder="أدخل الرمز"
              className="text-center text-2xl tracking-widest mb-4"
              maxLength={6}
              onChange={async (e) => {
                const code = e.target.value.replace(/\D/g, "");
                if (code.length === 6) {
                  try {
                    const response = await apiRequest("POST", "/api/darkcode-auth/verify-2fa", {
                      sessionToken,
                      code,
                    });
                    if (response.success) {
                      setTwoFactorRequired(false);
                      setIsAuthenticated(true);
                    }
                  } catch {
                    toast({
                      variant: "destructive",
                      title: "خطأ",
                      description: "الرمز غير صحيح",
                    });
                  }
                }
              }}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {showSetup2FA && !qrCode && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-yellow-800">تنبيه أمني</h3>
                <p className="text-yellow-700 text-sm">يُنصح بتفعيل التحقق بخطوتين لحماية حسابك</p>
              </div>
              <Button onClick={handleSetup2FA} variant="outline" className="border-yellow-500 text-yellow-700">
                إعداد الآن
              </Button>
            </div>
          </div>
        )}

        {qrCode && (
          <Dialog open={!!qrCode} onOpenChange={() => setQrCode("")}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إعداد التحقق بخطوتين</DialogTitle>
                <DialogDescription>
                  امسح الرمز باستخدام Google Authenticator
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col items-center space-y-4">
                <img src={qrCode} alt="QR Code" className="w-48 h-48" />
                <Input
                  type="text"
                  value={setupCode}
                  onChange={(e) => setSetupCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="أدخل الرمز للتأكيد"
                  className="text-center text-xl tracking-widest"
                  maxLength={6}
                />
                <Button
                  onClick={handleEnable2FA}
                  disabled={setupCode.length !== 6}
                  className="w-full"
                >
                  تفعيل التحقق بخطوتين
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}

        <div className="bg-white rounded-lg shadow-sm border mb-6">
          <div className="p-6 border-b flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">لوحة التحكم الآمنة</h1>
              <p className="text-gray-600 mt-2">DarkCode Admin Panel</p>
            </div>
            <Button onClick={handleLogout} variant="outline" className="text-red-600 border-red-300">
              تسجيل الخروج
            </Button>
          </div>

          <Tabs defaultValue="tasks" className="w-full">
            <TabsList className="grid w-full grid-cols-11 gap-1 p-1">
              <TabsTrigger value="tasks">Tasks</TabsTrigger>
              <TabsTrigger value="quests">Quests</TabsTrigger>
              <TabsTrigger value="big-tasks">Big Tasks</TabsTrigger>
              <TabsTrigger value="investment">Investment</TabsTrigger>
              <TabsTrigger value="wallet">Wallet</TabsTrigger>
              <TabsTrigger value="withdrawals">Withdrawals</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="support">Support</TabsTrigger>
              <TabsTrigger value="welcome">Welcome</TabsTrigger>
              <TabsTrigger value="free-gift">Free Gift</TabsTrigger>
              <TabsTrigger value="channels">Channels</TabsTrigger>
            </TabsList>

            <div className="bg-white rounded-lg shadow-sm border p-6">
              <TabsContent value="tasks">
                <TaskManagement />
              </TabsContent>
              <TabsContent value="quests">
                <QuestManagement />
              </TabsContent>
              <TabsContent value="big-tasks">
                <BigTaskManagement />
              </TabsContent>
              <TabsContent value="investment">
                <InvestmentManagement />
              </TabsContent>
              <TabsContent value="wallet">
                <div className="space-y-8">
                  <WithdrawalInfoSettingsComponent />
                  <ExchangeRateInfoSettingsComponent />
                  <div className="border-t pt-8">
                    <PointsExchangeSettingsComponent />
                  </div>
                  <div className="border-t pt-8">
                    <WalletManagement />
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="withdrawals">
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Channel Settings</h2>
                    <WithdrawalChannelSettingsComponent />
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="users">
                <UserManagement />
              </TabsContent>
              <TabsContent value="support">
                <SupportSettingsComponent />
              </TabsContent>
              <TabsContent value="welcome">
                <WelcomeMessageSettings />
              </TabsContent>
              <TabsContent value="free-gift">
                <FreeGiftSettings />
              </TabsContent>
              <TabsContent value="channels">
                <MandatoryChannelsSettings />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
