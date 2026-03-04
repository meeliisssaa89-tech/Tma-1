import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function AdminLoginPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [showTwoFactor, setShowTwoFactor] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionToken, setSessionToken] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await apiRequest("POST", "/api/darkcode-auth/login", {
        email,
        password,
      });

      if (response.requiresTwoFactor) {
        setSessionToken(response.sessionToken);
        setShowTwoFactor(true);
        toast({
          title: "التحقق بخطوتين مطلوب",
          description: "أدخل الرمز من تطبيق المصادقة",
        });
      } else if (response.success) {
        localStorage.setItem("adminSessionToken", response.sessionToken);
        setLocation("/darkcode-x9k7m2-panel");
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "خطأ في تسجيل الدخول",
        description: error.message || "البريد أو كلمة المرور غير صحيحة",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await apiRequest("POST", "/api/darkcode-auth/verify-2fa", {
        sessionToken,
        code: twoFactorCode,
      });

      if (response.success) {
        localStorage.setItem("adminSessionToken", sessionToken);
        setLocation("/darkcode-x9k7m2-panel");
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "خطأ",
        description: "الرمز غير صحيح",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-gray-800/90 border-purple-500/30 shadow-2xl">
        <CardHeader className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <CardTitle className="text-2xl font-bold text-white">
            {showTwoFactor ? "التحقق بخطوتين" : "تسجيل الدخول"}
          </CardTitle>
          <p className="text-gray-400 text-sm mt-2">
            {showTwoFactor ? "أدخل الرمز من تطبيق المصادقة" : "لوحة التحكم الآمنة"}
          </p>
        </CardHeader>
        <CardContent>
          {!showTwoFactor ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-300">البريد الإلكتروني</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                  placeholder="admin@example.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300">كلمة المرور</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                  placeholder="••••••••"
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                {isLoading ? "جاري الدخول..." : "تسجيل الدخول"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerify2FA} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code" className="text-gray-300">رمز التحقق</Label>
                <Input
                  id="code"
                  type="text"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="bg-gray-700 border-gray-600 text-white text-center text-2xl tracking-widest placeholder:text-gray-400"
                  placeholder="000000"
                  maxLength={6}
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={isLoading || twoFactorCode.length !== 6}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                {isLoading ? "جاري التحقق..." : "تأكيد الرمز"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setShowTwoFactor(false);
                  setTwoFactorCode("");
                }}
                className="w-full text-gray-400 hover:text-white"
              >
                العودة
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
