import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export function PointsExchangeSettingsComponent() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [minimumPoints, setMinimumPoints] = useState(5000);
  const [infoMessage, setInfoMessage] = useState("You must have at least 5,000 points to exchange.");

  const { data: settingsData } = useQuery({
    queryKey: ["/api/admin/points-exchange-settings"],
    staleTime: 1000 * 60,
  });

  useEffect(() => {
    if (settingsData?.settings) {
      setMinimumPoints(settingsData.settings.minimumPoints);
      setInfoMessage(settingsData.settings.infoMessage);
    }
  }, [settingsData?.settings]);

  const updateMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/admin/points-exchange-settings", {
        minimumPoints: parseInt(minimumPoints.toString()),
        infoMessage,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Points exchange settings updated successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/points-exchange-settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/points-exchange-settings"] });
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
    if (!minimumPoints || minimumPoints < 0 || !infoMessage.trim()) {
      toast({
        title: "Error",
        description: "Please fill in all fields correctly",
        variant: "destructive",
      });
      return;
    }
    updateMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Global Points Exchange Minimum</h3>
        <p className="text-sm text-gray-600 mb-4">
          Set the minimum number of points required for users to exchange into currency
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="minimumPoints">Minimum Points Required</Label>
          <Input
            id="minimumPoints"
            type="number"
            min="0"
            placeholder="e.g., 5000"
            value={minimumPoints}
            onChange={(e) => setMinimumPoints(parseInt(e.target.value) || 0)}
            className="mt-1"
          />
          <p className="text-xs text-gray-500 mt-1">
            Users must have at least this many points to exchange
          </p>
        </div>

        <div>
          <Label htmlFor="infoMessage">Info Message for Users</Label>
          <Textarea
            id="infoMessage"
            placeholder="e.g., You must have at least 5,000 points to exchange."
            value={infoMessage}
            onChange={(e) => setInfoMessage(e.target.value)}
            className="mt-1"
            rows={3}
          />
          <p className="text-xs text-gray-500 mt-1">
            This message will be shown to users when they try to exchange below the minimum
          </p>
        </div>
      </div>

      <Button
        onClick={handleUpdate}
        disabled={updateMutation.isPending}
        className="w-full"
      >
        {updateMutation.isPending ? "Updating..." : "Update Settings"}
      </Button>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm font-semibold text-blue-900 mb-2">📋 Individual Currency Minimums</p>
        <p className="text-xs text-blue-800">
          You can also set individual minimum limits for each withdrawal method in the Withdrawal Methods section. Each method can have its own minAmount limit.
        </p>
      </div>
    </div>
  );
}
