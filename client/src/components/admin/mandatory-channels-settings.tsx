import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Trash2, Plus } from "lucide-react"
import { apiRequest } from "@/lib/queryClient"
import { useToast } from "@/hooks/use-toast"

export function MandatoryChannelsSettings() {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [newChannel, setNewChannel] = useState({
    channelUsername: "",
    channelName: "",
    displayOrder: 0
  })

  const { data: channelsData } = useQuery({
    queryKey: ["/api/admin/mandatory-channels"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/admin/mandatory-channels")
      return response
    }
  })

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/admin/mandatory-channels", data),
    onSuccess: () => {
      toast("✅ تمت إضافة القناة بنجاح")
      queryClient.invalidateQueries({ queryKey: ["/api/admin/mandatory-channels"] })
      queryClient.invalidateQueries({ queryKey: ["/api/mandatory-channels"] })
      setNewChannel({ channelUsername: "", channelName: "", displayOrder: 0 })
    },
    onError: (error: any) => {
      toast(error.message || "خطأ في الإضافة", "error")
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/admin/mandatory-channels/${id}`),
    onSuccess: () => {
      toast("✅ تم حذف القناة بنجاح")
      queryClient.invalidateQueries({ queryKey: ["/api/admin/mandatory-channels"] })
      queryClient.invalidateQueries({ queryKey: ["/api/mandatory-channels"] })
    },
    onError: (error: any) => {
      toast(error.message || "خطأ في الحذف", "error")
    }
  })

  const channels = channelsData?.channels || []

  const handleCreate = () => {
    if (newChannel.channelUsername && newChannel.channelName) {
      createMutation.mutate(newChannel)
    }
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <Card>
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="text-lg md:text-xl">القنوات الإلزامية</CardTitle>
        </CardHeader>
        <CardContent className="p-4 md:p-6 pt-0 md:pt-0">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
              <div>
                <Label>اسم المستخدم (@channel)</Label>
                <Input
                  placeholder="@my_channel"
                  value={newChannel.channelUsername}
                  onChange={(e) => setNewChannel({ ...newChannel, channelUsername: e.target.value })}
                />
              </div>
              <div>
                <Label>اسم القناة</Label>
                <Input
                  placeholder="قناتي الرسمية"
                  value={newChannel.channelName}
                  onChange={(e) => setNewChannel({ ...newChannel, channelName: e.target.value })}
                />
              </div>
              <div>
                <Label>الترتيب</Label>
                <Input
                  type="number"
                  value={newChannel.displayOrder}
                  onChange={(e) => setNewChannel({ ...newChannel, displayOrder: parseInt(e.target.value) })}
                />
              </div>
            </div>
            <Button 
              onClick={handleCreate} 
              disabled={createMutation.isPending}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              إضافة قناة
            </Button>
          </div>

          <div className="mt-6 space-y-3">
            {channels.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                لا توجد قنوات إلزامية حالياً
              </div>
            ) : (
              channels.map((channel: any) => (
                <div key={channel.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                  <div className="flex-1">
                    <div className="font-semibold">{channel.channelName}</div>
                    <div className="text-sm text-gray-500">{channel.channelUsername}</div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={deleteMutation.isPending}
                    onClick={() => deleteMutation.mutate(channel.id)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
