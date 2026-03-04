
import { useState, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { apiRequest } from "@/lib/queryClient"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function WelcomeMessageSettings() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  
  const [messageText, setMessageText] = useState("Welcome <username>! 🎉")
  const [targetType, setTargetType] = useState<"users" | "channels">("users")
  const [channelIds, setChannelIds] = useState("")
  const [isScheduled, setIsScheduled] = useState(false)
  const [scheduleIntervalHours, setScheduleIntervalHours] = useState(24)
  const [buttons, setButtons] = useState<Array<{name: string, url: string}>>([])
  const [newButtonName, setNewButtonName] = useState("")
  const [newButtonUrl, setNewButtonUrl] = useState("")

  const { data: settingsData } = useQuery<{ settings: any }>({
    queryKey: ["/api/admin/welcome-message-settings"]
  })

  const settings = settingsData?.settings

  useEffect(() => {
    if (settings) {
      setMessageText(settings.messageText || "Welcome <username>! 🎉")
      setTargetType(settings.targetType || "users")
      setChannelIds(settings.channelIds || "")
      setIsScheduled(settings.isScheduled || false)
      setScheduleIntervalHours(settings.scheduleIntervalHours || 24)
      setButtons(settings.buttons ? JSON.parse(settings.buttons) : [])
    }
  }, [settings])

  const updateMutation = useMutation({
    mutationFn: (data: any) =>
      apiRequest("POST", "/api/admin/welcome-message-settings", data),
    onSuccess: () => {
      toast("Welcome message settings updated successfully!")
      queryClient.invalidateQueries({ queryKey: ["/api/admin/welcome-message-settings"] })
    },
    onError: (error: any) => {
      toast(error.message || "Failed to update settings", "error")
    }
  })

  const sendNowMutation = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/admin/welcome-message/send-now", {}),
    onSuccess: (data: any) => {
      toast(`Messages sent! Success: ${data.sentCount}, Errors: ${data.errorCount}`)
      queryClient.invalidateQueries({ queryKey: ["/api/admin/welcome-message-settings"] })
    },
    onError: (error: any) => {
      toast(error.message || "Failed to send messages", "error")
    }
  })

  const handleSave = () => {
    updateMutation.mutate({
      messageText,
      targetType,
      channelIds,
      isScheduled,
      scheduleIntervalHours,
      buttons
    })
  }

  const handleAddButton = () => {
    if (!newButtonName.trim() || !newButtonUrl.trim()) {
      toast("Please enter both button name and URL", "error")
      return
    }
    setButtons([...buttons, { name: newButtonName, url: newButtonUrl }])
    setNewButtonName("")
    setNewButtonUrl("")
  }

  const handleRemoveButton = (index: number) => {
    setButtons(buttons.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-1">Welcome Message</h2>
        <p className="text-gray-600 text-sm">Configure automated welcome messages for users or channels</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 md:p-4">
        <p className="text-sm text-blue-800">
          <strong>ℹ️ Usage:</strong> Use <code>&lt;username&gt;</code> in your message to insert the user's name dynamically.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <Label>Message Text</Label>
          <Textarea
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Enter your welcome message..."
            rows={5}
            className="mt-2"
          />
          <p className="text-xs text-gray-500 mt-1">
            Use HTML tags for formatting if needed
          </p>
        </div>

        <div>
          <Label>Target Type</Label>
          <div className="flex gap-4 mt-2">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="users"
                checked={targetType === "users"}
                onChange={(e) => setTargetType(e.target.value as "users")}
              />
              <span>All Users</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="channels"
                checked={targetType === "channels"}
                onChange={(e) => setTargetType(e.target.value as "channels")}
              />
              <span>Channels</span>
            </label>
          </div>
        </div>

        {targetType === "channels" && (
          <div>
            <Label>Channel IDs (comma-separated)</Label>
            <Input
              type="text"
              value={channelIds}
              onChange={(e) => setChannelIds(e.target.value)}
              placeholder="-1001234567890, -1009876543210"
              className="mt-2"
            />
            <p className="text-xs text-gray-500 mt-1">
              Enter channel IDs separated by commas (e.g., -1001234567890)
            </p>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <Label>Enable Scheduling</Label>
            <p className="text-xs text-gray-500">Send messages automatically at intervals</p>
          </div>
          <Switch
            checked={isScheduled}
            onCheckedChange={setIsScheduled}
          />
        </div>

        {isScheduled && (
          <div>
            <Label>Schedule Interval (hours)</Label>
            <Input
              type="number"
              min="1"
              value={scheduleIntervalHours}
              onChange={(e) => setScheduleIntervalHours(parseInt(e.target.value) || 24)}
              className="mt-2"
            />
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Inline Buttons</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {buttons.length > 0 && (
              <div className="space-y-2">
                {buttons.map((button, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div>
                      <p className="font-medium">{button.name}</p>
                      <p className="text-xs text-gray-500">{button.url}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleRemoveButton(index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <Input
                placeholder="Button Name"
                value={newButtonName}
                onChange={(e) => setNewButtonName(e.target.value)}
              />
              <Input
                placeholder="Button URL"
                value={newButtonUrl}
                onChange={(e) => setNewButtonUrl(e.target.value)}
              />
              <Button onClick={handleAddButton} className="w-full">
                Add Button
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="bg-[#0088CC] hover:bg-[#0077B3]"
          >
            {updateMutation.isPending ? "Saving..." : "Save Settings"}
          </Button>
          
          <Button
            onClick={() => sendNowMutation.mutate()}
            disabled={sendNowMutation.isPending || !settings}
            variant="outline"
          >
            {sendNowMutation.isPending ? "Sending..." : "Send Now"}
          </Button>
        </div>

        {settings?.lastSentAt && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm text-green-800">
              <strong>✓ Last sent:</strong> {new Date(settings.lastSentAt).toLocaleString()}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
