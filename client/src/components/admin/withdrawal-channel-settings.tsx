import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export function WithdrawalChannelSettingsComponent() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [botToken, setBotToken] = useState("");
  const [channelId, setChannelId] = useState("");

  const { data: settingsData, isLoading, refetch } = useQuery({
    queryKey: ["/api/admin/withdrawal-channel-settings"],
    staleTime: 1000 * 60,
  });

  const settings = settingsData?.settings;

  // Auto-populate form with existing settings
  useEffect(() => {
    if (settings && !botToken && !channelId) {
      setBotToken(settings.botToken || "");
      setChannelId(settings.channelId || "");
    }
  }, [settings]);

  const updateMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/admin/withdrawal-channel-settings", {
        botToken,
        channelId,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Withdrawal channel settings updated successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/withdrawal-channel-settings"] });
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to update settings",
        variant: "destructive",
      });
    },
  });

  const handleUpdate = () => {
    if (!botToken.trim() || !channelId.trim()) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }
    updateMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Withdrawal Channel Settings</h3>
        <p className="text-sm text-gray-600 mb-4">
          Configure Telegram channel for automatic withdrawal approval notifications
        </p>
      </div>

      {settings && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
          <p className="text-sm text-green-800">
            ✅ Current settings configured
          </p>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <Label htmlFor="botToken">Telegram Bot Token</Label>
          <Input
            id="botToken"
            type="password"
            placeholder="e.g., 123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
            value={botToken}
            onChange={(e) => setBotToken(e.target.value)}
            className="mt-1"
          />
          <p className="text-xs text-gray-500 mt-1">
            Get your bot token from @BotFather on Telegram
          </p>
        </div>

        <div>
          <Label htmlFor="channelId">Telegram Channel ID</Label>
          <Input
            id="channelId"
            placeholder="e.g., -1001234567890"
            value={channelId}
            onChange={(e) => setChannelId(e.target.value)}
            className="mt-1"
          />
          <p className="text-xs text-gray-500 mt-1">
            Get your channel ID using @userinfobot (format: -100...)
          </p>
        </div>
      </div>

      <Button
        onClick={handleUpdate}
        disabled={updateMutation.isPending || isLoading}
        className="w-full"
      >
        {updateMutation.isPending ? "Updating..." : "Update Settings"}
      </Button>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm font-semibold text-blue-900 mb-2">ℹ️ How to set up:</p>
        <ol className="text-xs text-blue-800 space-y-1 list-decimal list-inside">
          <li>Create a Telegram bot with @BotFather</li>
          <li>Add the bot to your withdrawal channel as admin</li>
          <li>Find your channel ID (use @userinfobot)</li>
          <li>Paste the bot token and channel ID above</li>
          <li>Save settings - done! You'll now receive notifications on approvals</li>
        </ol>
      </div>
    </div>
  );
}
