
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Gift, Trash2, RefreshCw, Users, Eye, EyeOff, Check, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function FreeGiftSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settingsData, isLoading } = useQuery<any>({
    queryKey: ["/api/admin/free-gift/settings"],
  });

  const { data: statsData } = useQuery<any>({
    queryKey: ["/api/admin/free-gift/stats"],
  });

  const [formData, setFormData] = useState({
    rewardPoints: 5000,
    friendsRequired: 0,
    adsRequired: 10,
    adRewardPoints: 100,
    isActive: true,
  });

  useEffect(() => {
    if (settingsData?.settings) {
      setFormData({
        rewardPoints: settingsData.settings.rewardPoints ?? 5000,
        friendsRequired: settingsData.settings.friendsRequired ?? 0,
        adsRequired: settingsData.settings.adsRequired ?? 10,
        adRewardPoints: settingsData.settings.adRewardPoints ?? 100,
        isActive: settingsData.settings.isActive ?? true,
      });
    }
  }, [settingsData]);

  const updateSettingsMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/admin/free-gift/settings", formData),
    onSuccess: () => {
      toast({ title: "Success!", description: "Free gift settings updated" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/free-gift/settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/free-gift/stats"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update settings", variant: "destructive" });
    },
  });

  const resetGiftMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/admin/free-gift/reset"),
    onSuccess: () => {
      toast({ title: "Success!", description: "All user progress has been reset" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/free-gift/stats"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to reset gift progress", variant: "destructive" });
    },
  });

  const deactivateGiftMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/admin/free-gift/settings", { ...formData, isActive: false }),
    onSuccess: () => {
      toast({ title: "Success!", description: "Free gift has been deactivated" });
      setFormData(prev => ({ ...prev, isActive: false }));
      queryClient.invalidateQueries({ queryKey: ["/api/admin/free-gift/settings"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to deactivate gift", variant: "destructive" });
    },
  });

  const stats = statsData?.stats || { totalClaimed: 0, totalProgress: 0, totalPointsGiven: 0 };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Current Gift Status Card */}
      <Card>
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="flex items-center space-x-2 text-lg md:text-xl">
            <Gift className="w-5 h-5" />
            <span>Status</span>
          </CardTitle>
          <CardDescription className="text-xs md:text-sm">
            View and manage campaign
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 md:p-6 pt-0 md:pt-0">
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : settingsData?.settings ? (
            <div className="space-y-4">
              {/* Status Badge */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium">Status</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  settingsData.settings.isActive 
                    ? "bg-green-100 text-green-700" 
                    : "bg-gray-100 text-gray-700"
                }`}>
                  {settingsData.settings.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              {/* Gift Details */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-purple-50 rounded-lg">
                  <p className="text-sm text-purple-600">Reward</p>
                  <p className="text-xl font-bold text-purple-800">
                    {settingsData.settings.rewardPoints?.toLocaleString()} pts
                  </p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-600">Friends Required</p>
                  <p className="text-xl font-bold text-blue-800">
                    {settingsData.settings.friendsRequired || 0}
                  </p>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg">
                  <p className="text-sm text-orange-600">Ads Required</p>
                  <p className="text-xl font-bold text-orange-800">
                    {settingsData.settings.adsRequired || 0}
                  </p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-600">Ad Reward</p>
                  <p className="text-xl font-bold text-green-800">
                    {settingsData.settings.adRewardPoints || 0} pts
                  </p>
                </div>
              </div>

              {/* Stats */}
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3 flex items-center">
                  <Users className="w-4 h-4 mr-2" />
                  Campaign Statistics
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center p-2 bg-gray-50 rounded">
                    <p className="text-2xl font-bold text-gray-800">{stats.totalClaimed}</p>
                    <p className="text-xs text-gray-500">Claimed</p>
                  </div>
                  <div className="text-center p-2 bg-gray-50 rounded">
                    <p className="text-2xl font-bold text-gray-800">{stats.totalProgress}</p>
                    <p className="text-xs text-gray-500">In Progress</p>
                  </div>
                  <div className="text-center p-2 bg-gray-50 rounded">
                    <p className="text-2xl font-bold text-gray-800">{stats.totalPointsGiven?.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">Points Given</p>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2 pt-2">
                {settingsData.settings.isActive ? (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" className="flex-1 text-orange-600 border-orange-200 hover:bg-orange-50">
                        <EyeOff className="w-4 h-4 mr-2" />
                        Deactivate Gift
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Deactivate Free Gift?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will hide the gift from users. They will see "No gift available" message.
                          You can reactivate it anytime.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deactivateGiftMutation.mutate()}>
                          Deactivate
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                ) : (
                  <Button 
                    variant="outline" 
                    className="flex-1 text-green-600 border-green-200 hover:bg-green-50"
                    onClick={() => {
                      setFormData(prev => ({ ...prev, isActive: true }));
                      updateSettingsMutation.mutate();
                    }}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Activate Gift
                  </Button>
                )}

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="flex-1 text-red-600 border-red-200 hover:bg-red-50">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Reset All Progress
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Reset All User Progress?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will reset all users' gift progress (ads watched, claimed status).
                        Users will need to start over to claim the gift.
                        This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={() => resetGiftMutation.mutate()}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Reset All Progress
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500">
              No gift configured yet. Set up a gift below.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Gift Settings Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Gift className="w-5 h-5" />
            <span>Gift Settings</span>
          </CardTitle>
          <CardDescription>
            Configure the free gift reward and requirements
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="rewardPoints">Gift Reward (Points)</Label>
            <Input
              id="rewardPoints"
              type="number"
              value={formData.rewardPoints}
              onChange={(e) => setFormData({ ...formData, rewardPoints: parseInt(e.target.value) || 0 })}
              placeholder="5000"
            />
            <p className="text-sm text-gray-500 mt-1">
              Total points users will receive when claiming the gift
            </p>
          </div>

          <div>
            <Label htmlFor="friendsRequired">Friends Required</Label>
            <Input
              id="friendsRequired"
              type="number"
              value={formData.friendsRequired}
              onChange={(e) => setFormData({ ...formData, friendsRequired: parseInt(e.target.value) || 0 })}
              placeholder="0"
            />
            <p className="text-sm text-gray-500 mt-1">
              Number of friends user must invite (0 = no requirement)
            </p>
          </div>

          <div>
            <Label htmlFor="adsRequired">Ads Required</Label>
            <Input
              id="adsRequired"
              type="number"
              value={formData.adsRequired}
              onChange={(e) => setFormData({ ...formData, adsRequired: parseInt(e.target.value) || 0 })}
              placeholder="10"
            />
            <p className="text-sm text-gray-500 mt-1">
              Number of ads user must watch (0 = no requirement)
            </p>
          </div>

          <div>
            <Label htmlFor="adRewardPoints">Ad Reward Points</Label>
            <Input
              id="adRewardPoints"
              type="number"
              value={formData.adRewardPoints}
              onChange={(e) => setFormData({ ...formData, adRewardPoints: parseInt(e.target.value) || 0 })}
              placeholder="100"
            />
            <p className="text-sm text-gray-500 mt-1">
              Points users earn for each ad watched in this section
            </p>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <Label htmlFor="isActive" className="font-medium">Gift Active</Label>
              <p className="text-sm text-gray-500">Show this gift to users</p>
            </div>
            <Switch
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
            />
          </div>

          <Button
            onClick={() => updateSettingsMutation.mutate()}
            disabled={updateSettingsMutation.isPending}
            className="w-full"
          >
            {updateSettingsMutation.isPending ? "Saving..." : "Save Settings"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
