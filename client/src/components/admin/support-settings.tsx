import { useState, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { SupportSettings } from "@shared/schema"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { apiRequest } from "@/lib/queryClient"

export function SupportSettingsComponent() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [telegramUsername, setTelegramUsername] = useState("")

  const { data: settingsData } = useQuery<{ settings: SupportSettings | null }>({
    queryKey: ["/api/support-settings"]
  })

  const settings = settingsData?.settings

  useEffect(() => {
    if (settings?.telegramUsername) {
      setTelegramUsername(settings.telegramUsername)
    }
  }, [settings])

  const updateMutation = useMutation({
    mutationFn: (username: string) =>
      apiRequest("POST", "/api/admin/support-settings", { telegramUsername: username }),
    onSuccess: () => {
      toast("Support settings updated successfully!")
      queryClient.invalidateQueries({ queryKey: ["/api/support-settings"] })
    },
    onError: (error: any) => {
      toast(error.message || "Failed to update support settings", "error")
    }
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!telegramUsername.trim()) {
      toast("Please enter a Telegram username", "error")
      return
    }

    updateMutation.mutate(telegramUsername)
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-1">Support Settings</h2>
        <p className="text-gray-600 text-sm">Configure the Telegram username for your support button</p>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-3 md:p-4 mb-4 md:mb-6">
        <p className="text-sm text-blue-800">
          <strong>ℹ️ Info:</strong> Users will be able to click the floating support icon in the app to contact you on Telegram.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Telegram Username
          </label>
          <div className="flex items-center space-x-2">
            <span className="text-gray-600">https://t.me/</span>
            <Input
              type="text"
              value={telegramUsername}
              onChange={(e) => {
                let value = e.target.value.trim()
                // Remove @ if user types it
                if (value.startsWith("@")) {
                  value = value.substring(1)
                }
                setTelegramUsername(value)
              }}
              placeholder="support_bot"
              className="flex-1"
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Enter your Telegram username without the @ symbol (e.g., support_bot)
          </p>
        </div>

        <Button
          type="submit"
          className="bg-[#0088CC] hover:bg-[#0077B3]"
          disabled={updateMutation.isPending}
        >
          {updateMutation.isPending ? "Updating..." : "Update Support Settings"}
        </Button>
      </form>

      {settings && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-green-800">
            <strong>✓ Current setting:</strong> https://t.me/{settings.telegramUsername}
          </p>
        </div>
      )}
    </div>
  )
}
