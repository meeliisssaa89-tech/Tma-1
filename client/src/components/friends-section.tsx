
import { useQuery } from "@tanstack/react-query"
import { Referral, User } from "@shared/schema"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { copyToClipboard } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Users, Share2, Copy } from "lucide-react"

interface FriendsSectionProps {
  user: User
}

export function FriendsSection({ user }: FriendsSectionProps) {
  const { toast } = useToast()

  const { data: referralsData, isLoading } = useQuery<{ referrals: Array<Referral & { referred: User }> }>({
    queryKey: ["/api/referrals", user.id],
    queryFn: async () => {
      const response = await fetch(`/api/referrals/${user.id}`)
      if (!response.ok) {
        throw new Error('Failed to fetch referrals')
      }
      return response.json()
    },
    refetchInterval: 3000 // تحديث كل 3 ثواني
  })

  // استخدام الكود مباشرة بدون بادئة
  const referralLink = `https://t.me/Eg_Token_bot?start=${user.referralCode}`
  const totalInvited = referralsData?.referrals?.length || 0
  // Calculate total earned from actual referral data - the referrer gets 500 points per referral
  const totalEarned = referralsData?.referrals?.reduce((sum, referral) => sum + (referral.pointsEarned || 500), 0) || 0

  const handleCopyLink = async () => {
    try {
      await copyToClipboard(referralLink)
      toast("تم نسخ رابط الدعوة!")
    } catch (error) {
      toast("فشل نسخ الرابط", "error")
    }
  }

  const handleShareTelegram = () => {
    const shareText = `🎉 انضم معي واحصل على مكافأة!\n\n💰 اكسب نقاط مجانية`
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(shareText)}`
    window.open(telegramUrl, '_blank')
  }

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div className="text-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800 mb-1">دعوة الأصدقاء 👥</h2>
        <p className="text-gray-600 text-sm">احصل على 500 نقطة لكل صديق!</p>
      </div>

      {/* Referral Code Display */}
      <Card className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 text-white">
        <div className="text-center">
          <p className="text-sm opacity-90 mb-2">كود الدعوة الخاص بك</p>
          <div className="text-3xl font-bold tracking-wider mb-4">
            {user.referralCode}
          </div>
          <div className="bg-white/20 rounded-lg p-3">
            <Input 
              type="text" 
              value={referralLink}
              readOnly 
              className="bg-white/90 text-gray-800 text-center text-sm border-0"
            />
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <Button 
          onClick={handleShareTelegram}
          className="bg-[#0088CC] hover:bg-[#0077B3] h-14 flex flex-col items-center justify-center gap-1"
        >
          <Share2 className="w-5 h-5" />
          <span className="text-xs">مشاركة</span>
        </Button>
        
        <Button 
          onClick={handleCopyLink}
          variant="outline"
          className="h-14 flex flex-col items-center justify-center gap-1 border-2"
        >
          <Copy className="w-5 h-5" />
          <span className="text-xs">نسخ الرابط</span>
        </Button>
      </div>

      {/* Stats Card */}
      <Card className="p-4">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600">{totalInvited}</div>
            <div className="text-sm text-gray-600">أصدقاء مدعوين</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">{totalEarned.toLocaleString()}</div>
            <div className="text-sm text-gray-600">نقاط مكتسبة</div>
          </div>
        </div>
      </Card>

      {/* Friends List */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Users className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-800">الأصدقاء المدعوين ({totalInvited})</h3>
        </div>
        
        {isLoading ? (
          <div className="text-center py-4 text-gray-500">جاري التحميل...</div>
        ) : referralsData && referralsData.referrals && referralsData.referrals.length > 0 ? (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {referralsData.referrals.map((referral) => (
              <div 
                key={referral.id} 
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">
                      {referral.referred?.firstName?.charAt(0) || '?'}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-800">
                      {referral.referred?.firstName || 'مستخدم'}
                    </div>
                    <div className="text-xs text-gray-500">
                      @{referral.referred?.username || 'user'}
                    </div>
                    <div className="text-xs text-gray-400">
                      {new Date(referral.createdAt).toLocaleDateString('ar-EG', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500 mb-1">حصل على:</div>
                  <div className="text-blue-600 font-semibold text-sm">
                    500 نقطة
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">لم تقم بدعوة أي أصدقاء بعد</p>
            <p className="text-sm text-gray-400 mt-1">ابدأ بمشاركة رابط الدعوة الخاص بك!</p>
          </div>
        )}
      </Card>
    </div>
  )
}
