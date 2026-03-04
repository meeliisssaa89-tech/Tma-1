
import { useState, useEffect } from "react"
import { useQuery, useMutation } from "@tanstack/react-query"
import { User } from "@shared/schema"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Check, ExternalLink } from "lucide-react"
import { apiRequest } from "@/lib/queryClient"
import { useTelegram } from "@/hooks/use-telegram"

interface ChannelVerificationProps {
  user: User
  onVerified: () => void
}

export default function ChannelVerification({ user, onVerified }: ChannelVerificationProps) {
  const [isVerifying, setIsVerifying] = useState(false)
  const { tg } = useTelegram()

  const { data: channelsData } = useQuery({
    queryKey: ["/api/mandatory-channels"],
    queryFn: async () => {
      const response = await fetch("/api/mandatory-channels")
      return response.json()
    }
  })

  const { data: subscriptionData } = useQuery({
    queryKey: ["/api/user", user.id, "/channel-subscription"],
    queryFn: async () => {
      const response = await fetch(`/api/user/${user.id}/channel-subscription`)
      return response.json()
    }
  })

  const verifyMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/user/${user.id}/verify-channels`, {
        chatId: tg?.initDataUnsafe?.user?.id
      })
      return response
    },
    onSuccess: (data) => {
      console.log("Verification response:", data)
      if (data?.verified) {
        console.log("✅ User verified, proceeding to app")
        onVerified()
      } else {
        console.log("❌ Verification failed:", data?.message)
        alert(data?.message || "يرجى التأكد من الاشتراك في جميع القنوات أولاً")
      }
      setIsVerifying(false)
    },
    onError: (error: any) => {
      console.error("❌ Verification error:", error)
      alert("حدث خطأ في التحقق. حاول مرة أخرى بعد لحظات")
      setIsVerifying(false)
    }
  })

  useEffect(() => {
    if (subscriptionData?.subscription?.hasVerified) {
      onVerified()
    }
  }, [subscriptionData])

  const channels = channelsData?.channels || []

  const handleVerify = () => {
    setIsVerifying(true)
    verifyMutation.mutate()
  }

  return (
    <div className="max-w-md mx-auto bg-gradient-to-br from-blue-50 to-purple-50 min-h-screen flex items-center justify-center p-4">
      <Card className="w-full p-6 shadow-xl">
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0C5.376 0 0 5.376 0 12s5.376 12 12 12 12-5.376 12-12S18.624 0 12 0zm5.568 8.16c-.102.023-.174.04-.25.04-.844 0-1.52-.773-1.52-1.726 0-.953.676-1.726 1.52-1.726.076 0 .148.017.25.04.03.01.095.03.143.055-.71-1.155-1.95-1.943-3.37-1.943-2.175 0-3.93 1.786-3.93 3.99 0 2.204 1.755 3.99 3.93 3.99 1.42 0 2.66-.788 3.37-1.943-.048.025-.113.045-.143.055z"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">اشترك في قنواتنا 📢</h1>
          <p className="text-gray-600">للاستمرار، يرجى الاشتراك في القنوات التالية</p>
        </div>

        <div className="space-y-3 mb-6">
          {channels.map((channel: any) => (
            <a
              key={channel.id}
              href={`https://t.me/${channel.channelUsername.replace('@', '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <div className="flex items-center justify-between p-4 bg-white rounded-lg border-2 border-blue-100 hover:border-blue-300 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 0C5.376 0 0 5.376 0 12s5.376 12 12 12 12-5.376 12-12S18.624 0 12 0zm5.568 8.16c-.102.023-.174.04-.25.04-.844 0-1.52-.773-1.52-1.726 0-.953.676-1.726 1.52-1.726.076 0 .148.017.25.04.03.01.095.03.143.055-.71-1.155-1.95-1.943-3.37-1.943-2.175 0-3.93 1.786-3.93 3.99 0 2.204 1.755 3.99 3.93 3.99 1.42 0 2.66-.788 3.37-1.943-.048.025-.113.045-.143.055z"/>
                    </svg>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">{channel.channelName}</div>
                    <div className="text-sm text-gray-500">{channel.channelUsername}</div>
                  </div>
                </div>
                <ExternalLink className="w-5 h-5 text-blue-600" />
              </div>
            </a>
          ))}
        </div>

        <Button
          onClick={handleVerify}
          disabled={isVerifying || channels.length === 0}
          className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-lg"
        >
          {isVerifying ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              جاري التحقق...
            </>
          ) : (
            <>
              <Check className="w-5 h-5 mr-2" />
              تحقق من الاشتراك
            </>
          )}
        </Button>

        <p className="text-xs text-gray-500 text-center mt-4">
          بعد الاشتراك في جميع القنوات، اضغط على زر "تحقق من الاشتراك"
        </p>
      </Card>
    </div>
  )
}
